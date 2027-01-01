import { expect, test } from "vitest";
import { areas, findArea, isEmptyArea, showsBackup, showsPlans, showsVersion } from "./areas";

test("Es gibt die vier Bereiche in der Reihenfolge der Leiste", () => {
  expect(areas.map((area) => area.title)).toEqual(["Heute", "Pläne", "Fortschritt", "Mehr"]);
});

test("Ein Bereich wird über seine Kennung gefunden", () => {
  expect(findArea(areas, "plans").title).toBe("Pläne");
});

test("Ein fehlender Bereich ist ein Fehler", () => {
  expect(() => findArea([], "today")).toThrow("Bereich today fehlt");
});

test("Nur Mehr zeigt die Version", () => {
  expect(areas.filter((area) => showsVersion(area.id)).map((area) => area.id)).toEqual(["more"]);
});

test("Pläne und Mehr haben einen Inhalt, die anderen Bereiche sind leer", () => {
  expect(areas.filter((area) => showsPlans(area.id)).map((area) => area.id)).toEqual(["plans"]);
  expect(areas.filter((area) => showsBackup(area.id)).map((area) => area.id)).toEqual(["more"]);
  expect(areas.filter((area) => isEmptyArea(area.id)).map((area) => area.id)).toEqual([
    "today",
    "progress",
  ]);
});
