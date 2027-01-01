import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { emptyContent, type Template } from "../shared";
import { chosenImport, initialImport } from "./importState";
import { importOutcome, importPreview } from "./importView";
import { addTemplate } from "./library";

const example: Template = JSON.parse(readFileSync("docs/examples/template.json", "utf8"));
const valid = chosenImport("a.json", { kind: "valid", template: example });

test("Nur eine fehlerfreie Datei ohne Widerspruch lässt sich speichern", () => {
  const issue = { place: "Woche 1", text: "Trainings fehlen" };
  expect(importOutcome(valid, [])).toMatchObject({ title: "Beispiel Kraft", template: example });
  const failures = [
    importOutcome(valid, [issue]),
    importOutcome(chosenImport("a", { kind: "invalid", issues: [issue] }), []),
    importOutcome(chosenImport("a", { kind: "notTemplate" }), []),
    importOutcome(chosenImport("a", { kind: "tooNew" }), []),
  ];
  for (const outcome of failures) {
    expect(outcome).toMatchObject({ title: "Import nicht möglich", template: undefined });
    expect(outcome.message).toContain("Es wurde nichts gespeichert.");
  }
  expect(failures[0]!.issues).toEqual([issue]);
  expect(importOutcome(initialImport, [])).toMatchObject({ message: "Wähle eine Datei." });
});

test("Sehr viele Fehler werden gekürzt, aber gezählt", () => {
  const issues = Array.from({ length: 70 }, (_, index) => ({ place: `${index}`, text: "x" }));
  const outcome = importOutcome(chosenImport("a", { kind: "invalid", issues }), []);
  expect(outcome.issues).toHaveLength(50);
  expect(outcome.message).toContain("70 Fehler");
});

test("Die Vorschau fasst die Datei zusammen", () => {
  expect(importPreview(example, emptyContent)).toMatchObject({
    size: "2 Wochen, 1 bis 2 Trainings pro Woche",
    newExercises: "12 neue Übungen",
    keptExercises: "",
    isReplacing: false,
  });
  const view = importPreview(example, emptyContent)!;
  expect(view.workouts.map((workout) => workout.title)).toEqual(["Tag A", "Tag B"]);
  expect(view.workouts[0]!.exercises).toContain("Kniebeuge, Rudern einarmig");
  expect(view.startValues).toContain("Rudern Startgewicht (kg, später)");
});

test("Bekannte Übungen heißen wie in der App, Abweichungen werden genannt", () => {
  const content = addTemplate(emptyContent, example);
  const [first, ...others] = example.exercises;
  const renamed = { ...example, exercises: [{ ...first!, name: "Anders" }, ...others] };
  const view = importPreview(renamed, content)!;
  expect(view).toMatchObject({
    newExercises: "Alle Übungen sind schon bekannt.",
    keptExercises: "In der Datei anders, in der App unverändert: Kniebeuge",
    isReplacing: true,
  });
  expect(view.workouts[0]!.exercises).not.toContain("Anders");
});
