import { expect, test } from "vitest";
import type { ExerciseKind, WorkSet } from "../../shared";
import { entryFormOf, findEntryProblems, hasProblems, readSets, type SetForm, withChangedSet } from "./setForm";

function formOf(set: WorkSet, patch: Partial<SetForm> = {}) {
  return withChangedSet(entryFormOf({ sets: [set], restSeconds: 60 }, "own-1rm"), 0, patch);
}

function isWrong(kind: ExerciseKind, patch: Partial<SetForm>): boolean {
  return hasProblems(findEntryProblems(formOf({ type: "normal" }, patch), kind));
}

test("Bereiche, Komma und „so viele wie möglich“ kommen richtig an", () => {
  const range = { repsKind: "range", reps: "8", repsTo: "12", rir: "1", rirTo: "2,5" } as const;
  const fixed = { weightKind: "fixed", kg: "22,5" } as const;
  expect(readSets(formOf({ type: "top" }, { ...range, ...fixed }), "weightReps")).toEqual([
    {
      type: "top",
      reps: { from: 8, to: 12 },
      rir: { from: 1, to: 2.5 },
      weight: { type: "fixed", kg: 22.5 },
    },
  ]);
  expect(readSets(formOf({ type: "normal" }, { repsKind: "max" }), "reps")).toEqual([
    { type: "normal", reps: "max" },
  ]);
});

test("Was nicht einstellbar ist, bleibt am Satz", () => {
  const set: WorkSet = { type: "test", reps: { startValue: "max", add: -3 }, perSide: true, heightCm: 40 };
  expect(readSets(formOf(set, { count: "2" }), "reps")).toEqual([{ ...set, count: 2 }]);
});

test("Fehlende Angaben gehen durch, falsche nicht", () => {
  expect(isWrong("weightReps", {})).toBe(false);
  expect(isWrong("weightReps", { weightKind: "percent" })).toBe(false);
  for (const patch of [
    { count: "" },
    { count: "1,5" },
    { reps: "0" },
    { reps: "fünf" },
    { repsKind: "range", reps: "8", repsTo: "8" },
    { repsKind: "range", reps: "8" },
    { weightKind: "fixed", kg: "0" },
    { weightKind: "percent", percent: "201" },
    { rir: "-1" },
    { rirTo: "2" },
  ] as const) {
    expect(isWrong("weightReps", patch), JSON.stringify(patch)).toBe(true);
  }
  expect(isWrong("hold", { seconds: "0" })).toBe(true);
  expect(isWrong("hold", { kg: "x" })).toBe(false);
});
