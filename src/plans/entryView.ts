import type { ExerciseKind, PlannedSet, Workout, WorkoutExercise, WorkSet } from "../shared";
import { type Amount, type Names, restText, secondsText } from "./setText";

export type Role = "warmup" | WorkSet["type"];

export type SetParts = {
  readonly role: Role;
  readonly kind: ExerciseKind | undefined;
  readonly count: number;
  readonly amount: Amount;
  readonly weight: string;
  readonly shortWeight: string;
  /** Das Gewicht ist noch zu finden, „mit“ passt dann nicht davor. */
  readonly isOpenWeight: boolean;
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

/** Setzt die fertig beschriebenen Sätze einer Übung zu ihrer Anzeige zusammen. */
export function buildEntryView(
  workout: Workout,
  entry: WorkoutExercise,
  names: Names,
  sets: readonly SetParts[],
): EntryView {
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

export function countOf(set: PlannedSet): number {
  return set.count ?? 1;
}

/** Alle Angaben eines Satzes, ausführlich. */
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
    .map(({ role, kind, count, amount, shortWeight, isOpenWeight, rir }) => {
      if (kind === "check") {
        const times = count === 1 ? "" : `${count} × `;
        return `${times}${["Abhaken", amount.short].filter(Boolean).join(", ")}`;
      }
      if (role === "top" && count === 1 && shortWeight) return `Top ${shortWeight}`;
      const prefix = role === "top" ? "Top " : role === "test" ? "Test " : "";
      const joiner = isOpenWeight ? "," : " mit";
      const load = shortWeight ? `${joiner} ${shortWeight}` : rir ? `, ${rir}` : "";
      return `${prefix}${count} × ${amount.short}${load}`;
    })
    .join(", danach ");
}
