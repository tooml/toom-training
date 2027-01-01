import type { WorkoutView } from "./entryView";

export type ChangedSet = {
  readonly exercise: string;
  readonly label: string;
  readonly before: string;
  readonly after: string;
};

/** Alle Sätze, die mit den neuen Werten anders aussehen. Beide Seiten zeigen dasselbe Training. */
export function listChangedSets(
  before: readonly WorkoutView[],
  after: readonly WorkoutView[],
): readonly ChangedSet[] {
  return before.flatMap((workout, workoutIndex) =>
    workout.entries.flatMap((entry, entryIndex) =>
      entry.sets.flatMap((set, setIndex) => {
        const next = after[workoutIndex]?.entries[entryIndex]?.sets[setIndex];
        return next && next.text !== set.text
          ? [{ exercise: entry.name, label: set.label, before: set.text, after: next.text }]
          : [];
      }),
    ),
  );
}

/** Steht statt der Vorschau da, wenn es keine gibt. */
export function previewNote(problems: readonly string[], changes: readonly ChangedSet[]): string {
  if (problems.length > 0) return "Die Vorschau erscheint, sobald alle Werte stimmen.";
  return changes.length === 0 ? "Am nächsten Training ändert sich nichts." : "";
}

export function hasPreview(note: string): boolean {
  return note === "";
}

export type ChangeStep = "correct" | "close" | "save";

export function chooseChangeStep(
  problems: readonly string[],
  current: ReadonlyMap<string, number>,
  values: Readonly<Record<string, number>>,
): ChangeStep {
  if (problems.length > 0) return "correct";
  const entries = Object.entries(values);
  const isSame =
    entries.length === current.size && entries.every(([id, value]) => current.get(id) === value);
  return isSame ? "close" : "save";
}
