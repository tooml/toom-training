import { expect, test } from "vitest";
import { areas } from "./areas";
import { areaRoute, openPlanId, openTemplateId, openWorkoutIndex, routeFromState, routeWithoutPage, routeWithPage } from "./route";

const page = { kind: "template", templateId: "a" } as const;
const today = { areaId: "today", pages: [] };

test("Ein gespeicherter Ort wird übernommen", () => {
  const route = { areaId: "plans", pages: [page] };
  expect(routeFromState(areas, route)).toEqual(route);
});

test("Plan und Startwerte liegen übereinander und kennen ihren Plan", () => {
  const pages = [
    { kind: "plan", planId: "p" },
    { kind: "startValues", planId: "p" },
  ];
  const route = routeFromState(areas, { areaId: "plans", pages });
  expect(route.pages).toEqual(pages);
  expect([openPlanId(route), openTemplateId(route)]).toEqual(["p", ""]);
  const start = routeWithPage(areaRoute("plans"), { kind: "startPlan", templateId: "a" });
  expect([openPlanId(start), openTemplateId(start)]).toEqual(["", "a"]);
});

test("Ein Eintrag aus einer früheren Version hat keine Unterseiten", () => {
  expect(routeFromState(areas, { areaId: "progress" })).toEqual(areaRoute("progress"));
});

test("Ohne gültigen Bereich gilt Heute, ohne gültige Unterseite der Bereich", () => {
  for (const state of [null, undefined, "plans", {}, { areaId: "unknown", pages: [page] }]) {
    expect(routeFromState(areas, state)).toEqual(today);
  }
  for (const pages of [[null], [{ kind: "unknown" }], [{ kind: "template" }], [{ kind: "plan", templateId: "a" }], "x"]) {
    expect(routeFromState(areas, { areaId: "plans", pages })).toEqual(areaRoute("plans"));
  }
});

test("Unterseiten kommen oben dazu und gehen von oben weg", () => {
  const plans = areaRoute("plans");
  expect(routeWithPage(plans, page)).toEqual({ areaId: "plans", pages: [page] });
  expect(routeWithoutPage(routeWithPage(plans, page))).toEqual(plans);
});

test("Die Seiten des Editors überstehen ein Neuladen", () => {
  const pages = [{ kind: "editTemplate" }, { kind: "pickExercise", workoutIndex: 1 }];
  const route = routeFromState(areas, { areaId: "plans", pages });
  expect(route.pages).toEqual(pages);
  expect([openWorkoutIndex(route), openWorkoutIndex(areaRoute("plans"))]).toEqual([1, 0]);
  const broken = [{ kind: "pickExercise" }];
  expect(routeFromState(areas, { areaId: "plans", pages: broken })).toEqual(areaRoute("plans"));
});
