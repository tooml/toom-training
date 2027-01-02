import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { emptyContent, type Template } from "../shared";
import { calculateWorkout } from "./calculateWorkout";
import { addTemplate, removeTemplate } from "./library";
import {
  changeStartValues,
  currentStartValues,
  endRunningPlan,
  findRunningPlan,
  resumePlan,
  startPlan,
  type PlanStart,
} from "./planLibrary";

const example: Template = JSON.parse(readFileSync("docs/examples/template.json", "utf8"));
const library = addTemplate(emptyContent, example);
const start: PlanStart = {
  startDate: "2027-01-04",
  weekdays: ["mon", "thu"],
  startValues: { "squat-1rm": 110, "pull-up-extra": 0, "push-up-max": 20 },
};
const first = { id: "a", savedAt: "2027-01-01T12:00:00.000Z" };
const second = { id: "b", savedAt: "2027-02-01T12:00:00.000Z" };
const started = startPlan(library, example, start, first);

test("Aus einem Template wird ein Plan mit Startdatum, Tagen und eigenen Werten", () => {
  expect(started).toEqual({
    ...library,
    plans: [
      {
        id: "a",
        template: example,
        startDate: "2027-01-04",
        weekdays: ["mon", "thu"],
        startValues: [{ savedAt: first.savedAt, values: start.startValues }],
      },
    ],
  });
  expect(findRunningPlan(started)?.id).toBe("a");
  expect(findRunningPlan(library)).toBeUndefined();
});

test("Ein neuer Plan beendet den laufenden in derselben Änderung", () => {
  const content = startPlan(started, example, start, second);
  expect(content.plans.map(({ id, endedAt }) => [id, endedAt])).toEqual([
    ["a", second.savedAt],
    ["b", undefined],
  ]);
});

test("Ein schon beendeter Plan behält sein Ende und seine Werte", () => {
  const ended = endRunningPlan(started, second.savedAt);
  expect(findRunningPlan(ended)).toBeUndefined();
  expect(endRunningPlan(ended, "2027-03-01T12:00:00.000Z")).toEqual(ended);
  expect(changeStartValues(ended, "a", { savedAt: second.savedAt, values: {} })).toEqual(ended);
});

test("Ein beendeter Plan läuft nach dem Fortsetzen genauso weiter wie vorher", () => {
  const values = { ...start.startValues, "squat-1rm": 120 };
  const changed = changeStartValues(started, "a", { savedAt: first.savedAt, values });
  const ended = endRunningPlan(changed, second.savedAt);
  const resumed = resumePlan(ended, "a", "2027-03-01T12:00:00.000Z");
  expect(resumed).toEqual(changed);
  expect(Object.hasOwn(resumed.plans[0]!, "endedAt")).toBe(false);
});

test("Fortsetzen beendet den laufenden Plan in derselben Änderung", () => {
  const content = startPlan(started, example, start, second);
  const resumedAt = "2027-03-01T12:00:00.000Z";
  const resumed = resumePlan(content, "a", resumedAt);
  expect(resumed.plans.map(({ id, endedAt }) => [id, endedAt])).toEqual([
    ["a", undefined],
    ["b", resumedAt],
  ]);
});

test("Fortsetzen ändert nichts, wenn der Plan schon läuft oder fehlt", () => {
  expect(resumePlan(started, "a", second.savedAt)).toEqual(started);
  expect(resumePlan(started, "fehlt", second.savedAt)).toEqual(started);
});

test("Ersetzen oder Löschen des Templates ändert den Plan nicht", () => {
  const replaced = addTemplate(started, { ...example, name: "Geändert", weeks: [] });
  expect(replaced.plans).toEqual(started.plans);
  expect(removeTemplate(started, example.id).plans).toEqual(started.plans);
});

test("Der Plan übernimmt Name und Gewichtsschritt, wie sie in der App stehen", () => {
  const exercises = library.exercises.map((exercise) =>
    exercise.id === "squat" ? { ...exercise, name: "Anders", weightStep: 5 } : exercise,
  );
  const plan = startPlan({ ...library, exercises }, example, start, first).plans[0]!;
  expect(plan.template.exercises[0]).toMatchObject({ name: "Anders", weightStep: 5 });
});

test("Neue Werte ändern die Gewichte, alte bleiben gespeichert, das Template bleibt gleich", () => {
  const values = { ...start.startValues, "squat-1rm": 120, "row-start": 24 };
  const content = changeStartValues(started, "a", { savedAt: second.savedAt, values });
  const plan = content.plans[0]!;
  expect(plan.startValues).toEqual([
    { savedAt: first.savedAt, values: start.startValues },
    { savedAt: second.savedAt, values },
  ]);
  expect(content.templates).toEqual([example]);
  const entries = calculateWorkout(plan.template.weeks[0]!.workouts[0]!, {
    startValues: currentStartValues(plan),
    exercises: plan.template.exercises,
  });
  // 82 % von 120 = 98,4 und 77 % = 92,4
  expect(entries[1]!.sets.map((set) => set.load)).toEqual([
    { kind: "weight", kg: 97.5 },
    { kind: "weight", kg: 92.5 },
  ]);
  expect(entries[2]!.sets[0]!.load).toEqual({ kind: "weight", kg: 24 });
});
