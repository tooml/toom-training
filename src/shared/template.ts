/** Aufbau eines Templates, beschrieben in `docs/template-format.md`. */
export type Template = {
  readonly format: "toom-training-template";
  readonly version: 1;
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly goals: readonly Goal[];
  readonly startValues: readonly StartValue[];
  readonly exercises: readonly Exercise[];
  readonly weeks: readonly Week[];
};

export type Goal = { readonly name: string; readonly target: string };

export type Range = { readonly from: number; readonly to: number };

export type StartValue = {
  readonly id: string;
  readonly name: string;
  readonly unit: "kg" | "reps";
  readonly later?: boolean;
  readonly guide?: number | Range;
};

export type ExerciseKind = "weightReps" | "reps" | "distance" | "check" | "hold";

export type Exercise = {
  readonly id: string;
  readonly name: string;
  readonly kind: ExerciseKind;
  readonly weightStep?: number;
  readonly link?: string;
  readonly alternatives?: readonly string[];
};

export type Week = { readonly name?: string; readonly workouts: readonly Workout[] };

export type Workout = { readonly name: string; readonly exercises: readonly WorkoutExercise[] };

export type WorkoutExercise = {
  readonly exercise: string;
  readonly pair?: string;
  readonly warmup?: readonly PlannedSet[];
  readonly sets: readonly WorkSet[];
  readonly restSeconds: number;
  readonly note?: string;
};

/** Welche Angaben vorkommen, hängt von der Art der Übung ab. */
export type PlannedSet = {
  readonly count?: number;
  readonly perSide?: boolean;
  readonly reps?: Reps;
  readonly weight?: Weight;
  readonly rir?: number | Range;
  readonly heightCm?: number;
  readonly meters?: number;
  readonly seconds?: number;
};

export type WorkSet = PlannedSet & { readonly type: "normal" | "top" | "backoff" | "test" };

export type Reps = number | Range | "max" | { readonly startValue: string; readonly add: number };

export type FixedWeight = { readonly type: "fixed"; readonly kg: number };

export type StartValueWeight = {
  readonly type: "startValue";
  readonly startValue: string;
  readonly add: number;
};

export type Weight =
  | FixedWeight
  | StartValueWeight
  | { readonly type: "percent"; readonly startValue: string; readonly percent: number }
  | { readonly type: "topSet"; readonly percent: number }
  | { readonly type: "firstSet"; readonly percent: number }
  | { readonly type: "bodyweight"; readonly added?: FixedWeight | StartValueWeight };
