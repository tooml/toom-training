import type {
  AppContent,
  ExerciseKind,
  PlannedSet,
  Template,
  Workout,
  WorkoutExercise,
} from "../shared";
import {
  buildEntryView,
  countOf,
  type EntryView,
  type Role,
  type SetParts,
  type WorkoutView,
} from "./entryView";
import {
  amountText,
  type Names,
  rirText,
  secondsText,
  shortWeightText,
  weightText,
} from "./setText";

type ListedSet = {
  readonly role: Role;
  readonly kind: ExerciseKind | undefined;
  readonly set: PlannedSet;
};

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
  return buildEntryView(workout, entry, names, sets);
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
    isOpenWeight: false,
    rir: rirText(set.rir),
  };
}
