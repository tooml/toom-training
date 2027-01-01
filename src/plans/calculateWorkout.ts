import type { Exercise, PlannedSet, Workout, WorkoutExercise } from "../shared";
import { type Anchors, findRawLoad, type Load, roundLoad } from "./load";
import { mapCarrying } from "./mapCarrying";
import { calculateReps, type CalculatedReps } from "./reps";

/** Was die Gewichte eines Plans bestimmt. Fehlt ein Startwert, wird er erst im Training gefunden. */
export type Basis = {
  readonly startValues: ReadonlyMap<string, number>;
  readonly exercises: readonly Exercise[];
};

/** Ein Satz mit seiner Vorgabe und dem, was daraus mit den eigenen Werten wird. */
export type CalculatedSet<Kind extends PlannedSet = PlannedSet> = {
  readonly set: Kind;
  readonly load: Load;
  readonly reps: CalculatedReps;
};

export type CalculatedEntry = {
  readonly entry: WorkoutExercise;
  readonly warmup: readonly CalculatedSet[];
  readonly sets: readonly CalculatedSet<WorkoutExercise["sets"][number]>[];
};

/** Gleiche Vorgaben und Werte ergeben immer dasselbe Ergebnis. */
export function calculateWorkout(workout: Workout, basis: Basis): readonly CalculatedEntry[] {
  return workout.exercises.map((entry) => calculateEntry(entry, basis));
}

function calculateEntry(entry: WorkoutExercise, basis: Basis): CalculatedEntry {
  const weightStep = weightStepOf(basis.exercises, entry.exercise);
  const sets = mapCarrying(
    entry.sets,
    noAnchors,
    (set, anchors) => calculateSet(set, basis, weightStep, anchors),
    anchorsAfter,
  );
  const warmupAnchors = anchorsForWarmup(sets);
  const warmup = listWarmup(entry).map((set) =>
    calculateSet(set, basis, weightStep, warmupAnchors),
  );
  return { entry, warmup, sets };
}

function calculateSet<Kind extends PlannedSet>(
  set: Kind,
  basis: Basis,
  weightStep: number,
  anchors: Anchors,
): CalculatedSet<Kind> {
  const raw = findRawLoad(set.weight, basis.startValues, anchors);
  const load = roundLoad(raw, weightStep);
  const reps = calculateReps(set.reps, basis.startValues);
  return { set, load, reps };
}

const noAnchors: Anchors = { topSetKg: undefined, firstSetKg: undefined };

function weightStepOf(exercises: readonly Exercise[], id: string): number {
  return exercises.find((exercise) => exercise.id === id)?.weightStep ?? 2.5;
}

function listWarmup(entry: WorkoutExercise): readonly PlannedSet[] {
  return entry.warmup ?? [];
}

/** Steht das Gewicht des letzten Topsatzes nicht fest, gilt kein früherer an seiner Stelle. */
function anchorsAfter(
  { set, load }: CalculatedEntry["sets"][number],
  anchors: Anchors,
): Anchors {
  if (set.type !== "top") return anchors;
  return { ...anchors, topSetKg: load.kind === "weight" ? load.kg : undefined };
}

function anchorsForWarmup(sets: CalculatedEntry["sets"]): Anchors {
  const load = sets[0]?.load;
  return { topSetKg: undefined, firstSetKg: load?.kind === "weight" ? load.kg : undefined };
}
