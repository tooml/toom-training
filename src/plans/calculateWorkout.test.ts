import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import type { Template, Weight, WorkoutExercise, WorkSet } from "../shared";
import { calculateWorkout } from "./calculateWorkout";

const example: Template = JSON.parse(readFileSync("docs/examples/template.json", "utf8"));

/** Alle Werte sind erfunden. */
const known = { "squat-1rm": 110, "pull-up-extra": 10, "push-up-max": 20 };

function calculate(week: number, day: number, values: Readonly<Record<string, number>>) {
  const workout = example.weeks[week]!.workouts[day]!;
  const startValues = new Map(Object.entries(values));
  const entries = calculateWorkout(workout, { startValues, exercises: example.exercises });
  return Object.fromEntries(entries.map((entry) => [entry.entry.exercise, entry]));
}

function loadsOf(
  sets: readonly Weight[],
  options: { values?: Record<string, number>; step?: number; types?: readonly WorkSet["type"][] },
) {
  const entry: WorkoutExercise = {
    exercise: "x",
    sets: sets.map((weight, index) => ({
      type: options.types?.[index] ?? "normal",
      reps: 5,
      weight,
    })),
    restSeconds: 0,
  };
  const step = options.step === undefined ? {} : { weightStep: options.step };
  const exercises = [{ id: "x", name: "X", kind: "weightReps", ...step } as const];
  const startValues = new Map(Object.entries(options.values ?? {}));
  const [result] = calculateWorkout({ name: "T", exercises: [entry] }, { startValues, exercises });
  return result!.sets.map((set) => set.load);
}

const plus = (add: number): Weight => ({ type: "startValue", startValue: "v", add });
const percent = (value: number): Weight => ({ type: "percent", startValue: "v", percent: value });
const ofTop = (value: number): Weight => ({ type: "topSet", percent: value });
const kg = (value: number) => ({ kind: "weight", kg: value });

test("Kniebeuge in Woche 1 wie von Hand gerechnet", () => {
  const { squat } = calculate(0, 0, known);
  // 82 % von 110 = 90,2 und 77 % = 84,7
  expect(squat!.sets.map((set) => set.load)).toEqual([kg(90), kg(85)]);
  // fest 20, 50 % von 90 = 45, 65 % von 110 = 71,5
  expect(squat!.warmup.map((set) => set.load)).toEqual([kg(20), kg(45), kg(72.5)]);
});

test("Kniebeuge in der Testwoche wie von Hand gerechnet", () => {
  const { squat } = calculate(1, 0, known);
  expect(squat!.sets.map((set) => set.load)).toEqual([kg(110), kg(112.5)]);
  // 60 % von 110 = 66
  expect(squat!.warmup.map((set) => set.load)).toEqual([kg(65)]);
});

test("Körpergewicht mit berechnetem, festem und ohne Zusatz", () => {
  const entry = calculate(0, 1, known)["pull-up"]!;
  expect(entry.warmup[0]!.load).toEqual({ kind: "bodyweight" });
  expect(entry.sets.map((set) => set.load)).toEqual([
    { kind: "added", kg: 12.5 },
    { kind: "added", kg: 5 },
  ]);
});

test("Zusatzgewicht wird nie kleiner als 0", () => {
  const added: Weight = {
    type: "bodyweight",
    added: { type: "startValue", startValue: "v", add: -5 },
  };
  expect(loadsOf([added], { values: { v: 2 } })).toEqual([{ kind: "added", kg: 0 }]);
});

test("Fehlende Werte nennen den Startwert, ein nachgetragener Wert wird gerechnet", () => {
  const open = calculate(0, 0, known)["row"]!;
  expect(open.sets[0]!.load).toEqual({ kind: "missing", startValue: "row-start", isAdded: false });
  const found = calculate(0, 0, { ...known, "row-start": 25 })["row"]!;
  expect(found.sets[0]!.load).toEqual(kg(26));
});

test("Wiederholungen: Startwert, Bereich, max, mindestens 1 und fehlend", () => {
  const day = calculate(0, 0, known);
  expect(day["push-up"]!.sets.map((set) => set.reps)).toEqual([17, "max"]);
  expect(day["row"]!.sets[0]!.reps).toEqual({ from: 8, to: 12 });
  expect(calculate(0, 0, { "push-up-max": 2 })["push-up"]!.sets[0]!.reps).toBe(1);
  expect(calculate(0, 0, {})["push-up"]!.sets[0]!.reps).toEqual({ missing: "push-up-max" });
});

test("Prozent von etwas Unbekanntem bleibt bei der Vorgabe", () => {
  expect(calculate(0, 1, known)["bench-press"]!.sets.map((set) => set.load)).toEqual([
    { kind: "free" },
    { kind: "relative", to: "topSet", percent: 90 },
  ]);
  const missing = calculate(1, 0, {})["squat"]!;
  expect(missing.sets[0]!.load).toEqual({ kind: "relative", to: "startValue", percent: 100 });
  expect(missing.warmup[0]!.load).toEqual({ kind: "relative", to: "firstSet", percent: 60 });
});

test("Prozent vom Topsatz nimmt das gerundete Gewicht des letzten Topsatzes davor", () => {
  const types = ["top", "backoff", "top", "backoff"] as const;
  // 101 → 100, davon 91 % = 91 → 90 (von 101 wären es 91,91 → 92,5). 81 → 80, davon 92 % = 73,6 → 72,5.
  const sets = [plus(0), ofTop(91), plus(-20), ofTop(92)];
  expect(loadsOf(sets, { values: { v: 101 }, types })).toEqual([
    kg(100),
    kg(90),
    kg(80),
    kg(72.5),
  ]);
  // Der zweite Topsatz steht nicht fest, der erste springt nicht für ihn ein.
  const open: Weight = { type: "startValue", startValue: "fehlt", add: 0 };
  const loads = loadsOf([plus(0), open, ofTop(90)], {
    values: { v: 100 },
    types: ["top", "top", "backoff"],
  });
  expect(loads[2]).toEqual({ kind: "relative", to: "topSet", percent: 90 });
});

test("Genau in der Mitte wird aufgerundet, auch wenn der Computer ungenau rechnet", () => {
  expect(loadsOf([percent(75)], { values: { v: 55 } })).toEqual([kg(42.5)]);
  // 0,35 : 0,1 ergibt im Computer etwas weniger als 3,5.
  expect(0.35 / 0.1).toBeLessThan(3.5);
  expect(loadsOf([plus(0)], { values: { v: 0.35 }, step: 0.1 })).toEqual([kg(0.4)]);
});

test("Der Gewichtsschritt der Übung gilt, ohne Angabe 2,5 kg", () => {
  expect(loadsOf([plus(0)], { values: { v: 21 } })).toEqual([kg(20)]);
  expect(loadsOf([plus(0)], { values: { v: 23 }, step: 4 })).toEqual([kg(24)]);
  expect(loadsOf([plus(0)], { values: { v: 0.3 }, step: 0.1 })).toEqual([kg(0.3)]);
});

test("Ein berechnetes Gewicht ist mindestens ein Gewichtsschritt", () => {
  expect(loadsOf([plus(-30), percent(1)], { values: { v: 20 } })).toEqual([kg(2.5), kg(2.5)]);
});

test("Feste kg werden nicht gerundet", () => {
  expect(loadsOf([{ type: "fixed", kg: 21 }], { step: 4 })).toEqual([kg(21)]);
});
