import { expect, test } from "vitest";
import {
  areaIdFromState,
  areas,
  findArea,
  isEmptyArea,
  showsFolderTest,
  showsVersion,
} from "./areas";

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

test("Mehr zeigt den Ordner-Test, die anderen Bereiche sind leer", () => {
  expect(areas.filter((area) => showsFolderTest(area.id)).map((area) => area.id)).toEqual(["more"]);
  expect(areas.filter((area) => isEmptyArea(area.id)).map((area) => area.id)).toEqual([
    "today",
    "plans",
    "progress",
  ]);
});

test("Ein gespeicherter Bereich wird übernommen", () => {
  expect(areaIdFromState(areas, { areaId: "progress" })).toBe("progress");
});

test("Ohne gültigen Eintrag gilt Heute", () => {
  for (const state of [null, undefined, "plans", {}, { areaId: "unknown" }]) {
    expect(areaIdFromState(areas, state)).toBe("today");
  }
});
