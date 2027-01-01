import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { emptyContent, type Template } from "../shared";
import { addTemplate, findKindConflicts, removeTemplate } from "./library";

const example: Template = JSON.parse(readFileSync("docs/examples/template.json", "utf8"));
const filled = addTemplate(emptyContent, example);

test("Ein Template bringt seine Übungen mit", () => {
  expect(filled).toEqual({ templates: [example], exercises: example.exercises, plans: [] });
  expect(emptyContent).toEqual({ templates: [], exercises: [], plans: [] });
});

test("Derselbe Import ein zweites Mal verdoppelt nichts", () => {
  expect(addTemplate(filled, example)).toEqual(filled);
});

test("Ersetzen behält den Platz und lässt bekannte Übungen unverändert", () => {
  const second = { ...example, id: "zweites" };
  const [first, ...others] = example.exercises;
  const added = { id: "neu", name: "Neu", kind: "check" } as const;
  const changed = {
    ...example,
    name: "Geändert",
    exercises: [{ ...first!, name: "Anders" }, ...others, added],
  };
  const content = addTemplate(addTemplate(filled, second), changed);
  expect(content.templates).toEqual([changed, second]);
  expect(content.exercises).toEqual([...example.exercises, added]);
});

test("Nach dem Löschen eines Templates bleiben die Übungen", () => {
  expect(removeTemplate(filled, example.id)).toEqual({
    templates: [],
    exercises: example.exercises,
    plans: [],
  });
  expect(removeTemplate(filled, "fehlt")).toEqual(filled);
});

test("Eine andere Art bei einer bekannten Übung ist ein Widerspruch", () => {
  const [first, ...others] = example.exercises;
  const changed = [{ ...first!, kind: "hold" } as const, ...others];
  expect(findKindConflicts(filled, example.exercises)).toEqual([]);
  expect(findKindConflicts(emptyContent, changed)).toEqual([]);
  expect(findKindConflicts(filled, changed)).toEqual([
    {
      place: "Übung 1 (Kniebeuge)",
      text: "Die ID „squat“ hat in der App schon die Art „Gewicht × Wiederholungen“, in der Datei „Zeit halten“",
    },
  ]);
});
