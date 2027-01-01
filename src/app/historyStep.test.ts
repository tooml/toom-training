import { expect, test } from "vitest";
import { chooseHistoryStep } from "./historyStep";
import { areaRoute, routeWithPage } from "./route";

const today = areaRoute("today");
const plans = areaRoute("plans");
const more = areaRoute("more");
const first = routeWithPage(plans, { kind: "importTemplate" });
const second = routeWithPage(plans, { kind: "template", templateId: "a" });
const deep = routeWithPage(first, { kind: "template", templateId: "a" });

test("Derselbe Ort ändert nichts", () => {
  for (const route of [today, plans, first, deep]) {
    expect(chooseHistoryStep(route, route)).toEqual({ back: 0, write: "nothing" });
  }
});

test("Bereiche und Unterseiten kommen als neuer Eintrag dazu", () => {
  for (const [from, to] of [[today, plans], [plans, first], [first, deep]] as const) {
    expect(chooseHistoryStep(from, to)).toEqual({ back: 0, write: "push" });
  }
});

test("Auf gleicher Höhe wird ersetzt", () => {
  expect(chooseHistoryStep(plans, more)).toEqual({ back: 0, write: "replace" });
  expect(chooseHistoryStep(first, second)).toEqual({ back: 0, write: "replace" });
});

test("Nach unten geht es zurück, ersetzt wird nur bei einem anderen Ziel", () => {
  expect(chooseHistoryStep(plans, today)).toEqual({ back: 1, write: "nothing" });
  expect(chooseHistoryStep(deep, today)).toEqual({ back: 3, write: "nothing" });
  expect(chooseHistoryStep(deep, first)).toEqual({ back: 1, write: "nothing" });
  expect(chooseHistoryStep(deep, plans)).toEqual({ back: 2, write: "nothing" });
  expect(chooseHistoryStep(deep, more)).toEqual({ back: 2, write: "replace" });
  expect(chooseHistoryStep(deep, second)).toEqual({ back: 1, write: "replace" });
});
