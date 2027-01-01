import type { AppContent, Plan, Workout } from "../shared";
import {
  type Basis,
  type CalculatedEntry,
  type CalculatedSet,
  calculateWorkout,
} from "./calculateWorkout";
import { collectGuides, type Guides, loadText, openRepsAmount, withReps } from "./calculatedText";
import {
  buildEntryView,
  countOf,
  type EntryView,
  type Role,
  type SetParts,
  type WorkoutView,
} from "./entryView";
import { currentStartValues } from "./planLibrary";
import { amountText, type Names, rirText, secondsText, weightText } from "./setText";

/** Ein Training im Plan, beides ab 0 gezählt. */
export type WorkoutPosition = { readonly week: number; readonly day: number };

export function findPlan(content: AppContent, id: string): Plan | undefined {
  return content.plans.find((plan) => plan.id === id);
}

/** Noch lässt sich nichts abhaken. Deshalb ist es immer das erste, bei einem beendeten Plan keines. */
export function nextPosition(plan: Plan): WorkoutPosition | undefined {
  return plan.endedAt === undefined ? { week: 0, day: 0 } : undefined;
}

/** Ein zweiter Tipp auf dasselbe Training schließt es wieder. */
export function togglePosition(
  current: WorkoutPosition | undefined,
  tapped: WorkoutPosition,
): WorkoutPosition | undefined {
  return current?.week === tapped.week && current.day === tapped.day ? undefined : tapped;
}

/** Ein Training mit den geltenden Werten des Plans. Ohne Auswahl kommt nichts heraus. */
export function plannedWorkouts(
  plan: Plan,
  position: WorkoutPosition | undefined,
): readonly WorkoutView[] {
  const startValues = currentStartValues(plan);
  return workoutsWith(plan, position, startValues);
}

/** Ein Training mit anderen Werten, z. B. für die Vorschau. */
export function workoutsWith(
  plan: Plan,
  position: WorkoutPosition | undefined,
  startValues: Basis["startValues"],
): readonly WorkoutView[] {
  const names = planNames(plan);
  const guides = collectGuides(plan.template.startValues);
  const basis = basisOf(plan, startValues);
  return workoutsAt(plan, position).map((workout) => workoutView(workout, basis, names, guides));
}

function planNames({ template }: Plan): Names {
  return {
    exercises: new Map(template.exercises.map(({ id, name }) => [id, name])),
    kinds: new Map(template.exercises.map(({ id, kind }) => [id, kind])),
    startValues: new Map(template.startValues.map(({ id, name }) => [id, name])),
  };
}

function basisOf(plan: Plan, startValues: Basis["startValues"]): Basis {
  return { startValues, exercises: plan.template.exercises };
}

function workoutsAt(plan: Plan, position: WorkoutPosition | undefined): readonly Workout[] {
  const workout = position && plan.template.weeks[position.week]?.workouts[position.day];
  return workout ? [workout] : [];
}

function workoutView(workout: Workout, basis: Basis, names: Names, guides: Guides): WorkoutView {
  const calculated = calculateWorkout(workout, basis);
  const entries = calculated.map((entry) => entryView(workout, entry, names, guides));
  return { title: workout.name, entries };
}

function entryView(
  workout: Workout,
  calculated: CalculatedEntry,
  names: Names,
  guides: Guides,
): EntryView {
  const sets = listSets(calculated).map((listed) =>
    describeSet(listed, calculated, names, guides),
  );
  return buildEntryView(workout, calculated.entry, names, sets);
}

type ListedSet = { readonly role: Role; readonly calculated: CalculatedSet };

function listSets({ warmup, sets }: CalculatedEntry): readonly ListedSet[] {
  return [
    ...warmup.map((calculated) => ({ role: "warmup", calculated }) as const),
    ...sets.map((calculated) => ({ role: calculated.set.type, calculated })),
  ];
}

function describeSet(
  { role, calculated }: ListedSet,
  { entry }: CalculatedEntry,
  names: Names,
  guides: Guides,
): SetParts {
  const { set, load } = calculated;
  const duration = secondsText(set.seconds);
  const fixed = amountText(withReps(calculated), names, duration);
  const weight = loadText(load, weightText(set.weight, names), guides);
  return {
    role,
    kind: names.kinds.get(entry.exercise),
    count: countOf(set),
    amount: openRepsAmount(calculated, fixed, guides),
    weight,
    shortWeight: weight,
    isOpenWeight: isMissing(load.kind),
    rir: rirText(set.rir),
  };
}

function isMissing(kind: CalculatedSet["load"]["kind"]): boolean {
  return kind === "missing";
}
