import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import type { Plan, StartValue, Template } from "../shared";
import { chooseStartStep, toggleWeekday } from "./startForm";
import {
  findAddedOnly,
  findValueProblems,
  readNumber,
  readValues,
  steppedText,
  valueProblem,
} from "./startValueInput";

const example: Template = JSON.parse(readFileSync("docs/examples/template.json", "utf8"));
const kg: StartValue = { id: "k", name: "Gewicht", unit: "kg" };
const reps: StartValue = { id: "r", name: "Maximum", unit: "reps" };
const none: ReadonlySet<string> = new Set();
const onlyAdded: ReadonlySet<string> = new Set(["k"]);

test("Komma und Punkt gelten beide", () => {
  expect(["102,5", "102.5", " 80 ", "0"].map(readNumber)).toEqual([102.5, 102.5, 80, 0]);
  expect(readNumber("  ")).toBeUndefined();
  for (const text of ["-5", "1,2,3", "1e3", "80 kg", "1.000,5", ","]) {
    expect(readNumber(text)).toBeNaN();
  }
});

test("Nur „später“-Werte dürfen leer sein, nur Zusatzgewicht 0", () => {
  expect(valueProblem(kg, undefined, none)).toBe("Bitte ausfüllen.");
  expect(valueProblem({ ...kg, later: true }, undefined, none)).toBe("");
  expect(valueProblem(kg, 0, none)).toBe("Der Wert muss über 0 liegen.");
  expect(valueProblem(kg, 0, onlyAdded)).toBe("");
  expect(valueProblem(kg, Number.NaN, onlyAdded)).toBe("Bitte eine Zahl eingeben.");
  expect(valueProblem(reps, 12.5, none)).toBe("Bitte eine ganze Zahl eingeben.");
  expect([...findAddedOnly(example)]).toEqual(["pull-up-extra"]);
});

test("Das Beispiel lässt sich mit drei Werten starten, die „später“-Werte fehlen dann", () => {
  const texts = { "squat-1rm": "102,5", "pull-up-extra": "0", "push-up-max": "20", "row-start": "" };
  expect(findValueProblems(example, texts)).toEqual([]);
  expect(readValues(example, texts)).toEqual({
    "squat-1rm": 102.5,
    "pull-up-extra": 0,
    "push-up-max": 20,
  });
  expect(findValueProblems(example, {})).toHaveLength(3);
});

test("Minus und Plus ändern um 2,5 kg oder 1 Wiederholung und bleiben erlaubt", () => {
  expect(steppedText(kg, "100", 1, none)).toBe("102,5");
  expect(steppedText(kg, "41,3", -1, none)).toBe("38,8");
  expect(steppedText(reps, "20", -1, none)).toBe("19");
  expect(steppedText(kg, "2,5", -1, none)).toBe("2,5");
  expect(steppedText(kg, "2,5", -1, onlyAdded)).toBe("0");
  expect(steppedText(kg, "", 1, none)).toBe("2,5");
  expect(steppedText(kg, "", -1, none)).toBe("");
  expect(steppedText(kg, "abc", 1, none)).toBe("abc");
});

test("Gestartet wird erst ohne Fehler, bei laufendem Plan nach Rückfrage", () => {
  expect(chooseStartStep("", [], undefined)).toBe("correct");
  expect(chooseStartStep("2027-01-04", ["Fehler"], undefined)).toBe("correct");
  expect(chooseStartStep("2027-01-04", [], {} as Plan)).toBe("ask");
  expect(chooseStartStep("2027-01-04", [], undefined)).toBe("start");
});

test("Trainingstage stehen in der Reihenfolge der Woche", () => {
  expect(toggleWeekday(["fri"], "mon")).toEqual(["mon", "fri"]);
  expect(toggleWeekday(["mon", "fri"], "mon")).toEqual(["fri"]);
});
