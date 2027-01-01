import type {
  AppContent,
  ExerciseKind,
  PlannedSet,
  Template,
  Workout,
  WorkoutExercise,
  WorkSet,
} from "../shared";
import {
  type Amount,
  amountText,
  type Names,
  restText,
  rirText,
  secondsText,
  shortWeightText,
  weightText,
} from "./setText";

type Role = "warmup" | WorkSet["type"];

type ListedSet = {
  readonly role: Role;
  readonly kind: ExerciseKind | undefined;
  readonly set: PlannedSet;
};

type SetParts = {
  readonly role: Role;
  readonly kind: ExerciseKind | undefined;
  readonly count: number;
  readonly amount: Amount;
  readonly weight: string;
  readonly shortWeight: string;
  readonly rir: string;
};

export type SetView = { readonly label: string; readonly text: string };

export type EntryView = {
  readonly name: string;
  readonly summary: string;
  /** Leer, wenn die Übung nicht im Wechsel gemacht wird. */
  readonly partner: string;
  readonly sets: readonly SetView[];
  readonly rest: string;
  readonly note: string | undefined;
};

export type WorkoutView = { readonly title: string; readonly entries: readonly EntryView[] };

export type WeekView = {
  readonly position: string;
  readonly name: string;
  readonly previous: number;
  readonly next: number;
  readonly isFirst: boolean;
  readonly isLast: boolean;
  readonly workouts: readonly WorkoutView[];
};

export function findTemplate(content: AppContent, id: string): Template | undefined {
  return content.templates.find((template) => template.id === id);
}

/** Bekannte Übungen heißen wie in der App, nicht wie in der Datei. */
export function collectNames(content: AppContent, template: Template): Names {
  const exercises = [...template.exercises, ...content.exercises];
  return {
    exercises: new Map(exercises.map(({ id, name }) => [id, name])),
    kinds: new Map(exercises.map(({ id, kind }) => [id, kind])),
    startValues: new Map(template.startValues.map(({ id, name }) => [id, name])),
  };
}

export function weekView(template: Template, index: number, names: Names): WeekView {
  const workouts = listWorkouts(template, index).map((workout) => workoutView(workout, names));
  return describeWeek(template, index, workouts);
}

function listWorkouts(template: Template, index: number): readonly Workout[] {
  return template.weeks[index]?.workouts ?? [];
}

function describeWeek(
  template: Template,
  index: number,
  workouts: readonly WorkoutView[],
): WeekView {
  const last = template.weeks.length - 1;
  return {
    position: `Woche ${index + 1} von ${last + 1}`,
    name: template.weeks[index]?.name ?? "",
    previous: index - 1,
    next: index + 1,
    isFirst: index <= 0,
    isLast: index >= last,
    workouts,
  };
}

function workoutView(workout: Workout, names: Names): WorkoutView {
  const entries = workout.exercises.map((entry) => entryView(workout, entry, names));
  return { title: workout.name, entries };
}

function entryView(workout: Workout, entry: WorkoutExercise, names: Names): EntryView {
  const sets = listSets(entry, names).map((listed) => describeSet(listed, names));
  const rest = secondsText(entry.restSeconds);
  return {
    name: nameOf(entry, names),
    summary: summaryText(sets),
    partner: partnerText(workout, entry, names),
    sets: sets.map(setView),
    rest: restText(rest),
    note: entry.note,
  };
}

function nameOf(entry: WorkoutExercise, names: Names): string {
  return names.exercises.get(entry.exercise) ?? entry.exercise;
}

function partnerText(workout: Workout, entry: WorkoutExercise, names: Names): string {
  const partner = workout.exercises.find(
    (other) => entry.pair !== undefined && other.pair === entry.pair && other !== entry,
  );
  return partner ? `Im Wechsel mit ${names.exercises.get(partner.exercise)}` : "";
}

function listSets(entry: WorkoutExercise, names: Names): readonly ListedSet[] {
  const kind = names.kinds.get(entry.exercise);
  return [
    ...(entry.warmup ?? []).map((set) => ({ role: "warmup", kind, set }) as const),
    ...entry.sets.map((set) => ({ role: set.type, kind, set })),
  ];
}

function describeSet({ role, kind, set }: ListedSet, names: Names): SetParts {
  const weight = weightText(set.weight, names);
  const duration = secondsText(set.seconds);
  return {
    role,
    kind,
    count: countOf(set),
    amount: amountText(set, names, duration),
    weight,
    shortWeight: shortWeightText(set.weight, weight),
    rir: rirText(set.rir),
  };
}

function countOf(set: PlannedSet): number {
  return set.count ?? 1;
}

/** Alle Angaben eines Satzes, wie sie in der Datei stehen. */
function setView(parts: SetParts): SetView {
  const { role, kind, count, amount, weight, rir } = parts;
  const labels: Readonly<Record<Role, string>> = {
    warmup: "Aufwärmen",
    normal: "Arbeitssatz",
    top: "Topsatz",
    backoff: "Nach dem Topsatz",
    test: "Testversuch",
  };
  const task = kind === "check" ? ["Abhaken", amount.long].filter(Boolean).join(", ") : amount.long;
  const hasWeight = kind === "weightReps" || kind === "distance";
  const load = weight || (hasWeight ? "Gewicht ohne Vorgabe" : "");
  return {
    label: labels[role],
    text: [`${count} × ${task}`, load, rir].filter(Boolean).join(", "),
  };
}

/** Kurzvorgabe der Arbeitssätze, z. B. „Top 82 %, danach 3 × 5 mit 77 %“. */
function summaryText(sets: readonly SetParts[]): string {
  return sets
    .filter((set) => set.role !== "warmup")
    .map(({ role, kind, count, amount, shortWeight, rir }) => {
      if (kind === "check") {
        const times = count === 1 ? "" : `${count} × `;
        return `${times}${["Abhaken", amount.short].filter(Boolean).join(", ")}`;
      }
      if (role === "top" && count === 1 && shortWeight) return `Top ${shortWeight}`;
      const prefix = role === "top" ? "Top " : role === "test" ? "Test " : "";
      const load = shortWeight ? ` mit ${shortWeight}` : rir ? `, ${rir}` : "";
      return `${prefix}${count} × ${amount.short}${load}`;
    })
    .join(", danach ");
}
