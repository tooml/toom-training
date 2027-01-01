import { expect, test } from "vitest";
import { areas } from "./areas";
import { areaRoute, routeFromState, routeWithoutPage, routeWithPage } from "./route";

const page = { kind: "template", templateId: "a" } as const;
const today = { areaId: "today", pages: [] };

test("Ein gespeicherter Ort wird übernommen", () => {
  const route = { areaId: "plans", pages: [page] };
  expect(routeFromState(areas, route)).toEqual(route);
});

test("Ein Eintrag aus einer früheren Version hat keine Unterseiten", () => {
  expect(routeFromState(areas, { areaId: "progress" })).toEqual(areaRoute("progress"));
});

test("Ohne gültigen Bereich gilt Heute, ohne gültige Unterseite der Bereich", () => {
  for (const state of [null, undefined, "plans", {}, { areaId: "unknown", pages: [page] }]) {
    expect(routeFromState(areas, state)).toEqual(today);
  }
  for (const pages of [[null], [{ kind: "unknown" }], [{ kind: "template" }], "x"]) {
    expect(routeFromState(areas, { areaId: "plans", pages })).toEqual(areaRoute("plans"));
  }
});

test("Unterseiten kommen oben dazu und gehen von oben weg", () => {
  const plans = areaRoute("plans");
  expect(routeWithPage(plans, page)).toEqual({ areaId: "plans", pages: [page] });
  expect(routeWithoutPage(routeWithPage(plans, page))).toEqual(plans);
});
