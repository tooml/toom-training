import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { emptyContent, type Template } from "../../shared";
import { addTemplate } from "../library";
import { endRunningPlan, startPlan } from "../planLibrary";
import { collectNames } from "../templateView";
import { createTemplate, listExercises, openDraft, openEntry } from "./draft";
import { entryInfo, issuesView, listWorkoutRows, overwriteText, runningNote, setGroupView } from "./editorView";
import { emptyListText, findSameName, searchExercises } from "./exerciseSearch";
import { createStep, emptyTemplateForm, findFormProblems, readForm, steppedCount } from "./newTemplateForm";

const example: Template = JSON.parse(readFileSync("docs/examples/template.json", "utf8"));
const content = addTemplate(emptyContent, example);
const names = collectNames(content, example);
const exercises = listExercises(content, example);

function open(workoutIndex: number, entryIndex: number) {
  const draft = openEntry(openDraft(example, true), workoutIndex, entryIndex, exercises);
  if (!draft.entry) throw new Error("Keine Übung offen");
  return { draft, entry: draft.entry };
}

test("Die Zeilen zeigen die Kurzvorgabe oder dass etwas fehlt", () => {
  const rows = listWorkoutRows(example, 0, names)[0]?.rows;
  expect(rows?.[1]).toEqual({
    name: "Kniebeuge",
    summary: "Top 82 %, danach 3 × 5 mit 77 %",
    partner: "",
  });
  const workouts = [
    { name: "", exercises: [{ exercise: "squat", sets: [{ type: "normal" }], restSeconds: 0 }] },
  ] as const;
  const open = listWorkoutRows({ ...example, weeks: [{ workouts }] }, 0, names)[0];
  expect([open?.title, open?.rows[0]?.summary]).toEqual(["Ohne Namen", "Angaben fehlen noch"]);
});

test("Nicht einstellbare Angaben sind auf der Übungsseite zu sehen", () => {
  const squat = open(0, 1);
  const info = entryInfo(squat.draft, squat.entry, names);
  expect(info.position).toBe("Woche 1, Tag A, Übung 2 von 5");
  expect(info.warmup).toHaveLength(3);
  expect(info.note).toContain("schwerer Satz");
  const row = open(0, 2);
  const rowInfo = entryInfo(row.draft, row.entry, names);
  expect(rowInfo.partner).toBe("Im Wechsel mit Liegestütz");
  expect(rowInfo.removeDetail).toContain("Der Wechsel wird aufgelöst");
  const kept = ([workout, entry]: readonly [number, number]) => {
    const { entry: opened } = open(workout, entry);
    const form = opened.form.sets[0];
    return form && setGroupView(form, 0, opened, names).kept;
  };
  expect(kept([0, 2])).toMatch(/^Nicht änderbar: .*, je Seite$/);
  expect(kept([1, 0])).toBe("Nicht änderbar: Höhe 50 cm");
  expect(kept([1, 2])).toContain("Körpergewicht");
  expect(kept([0, 1])).toBe("");
});

test("Am Rand geht es nicht weiter", () => {
  const first = open(0, 0);
  const last = open(0, 4);
  const moves = [first, last].map(({ draft, entry }) => {
    const { canRaise, canLower } = entryInfo(draft, entry, names);
    return [canRaise, canLower];
  });
  expect(moves).toEqual([[false, true], [true, false]]);
});

test("Nur ein laufender Plan aus diesem Template wird erwähnt", () => {
  const start = { startDate: "2027-01-04", weekdays: [], startValues: {} };
  const running = startPlan(content, example, start, { id: "p", savedAt: "a" });
  expect(runningNote(running, example.id)).toContain("bleibt unverändert");
  expect(runningNote(running, "other")).toBe("");
  expect(runningNote(endRunningPlan(running, "b"), example.id)).toBe("");
});

test("Lange Fehlerlisten werden gekürzt, betroffene Wochen genannt", () => {
  const issues = Array.from({ length: 12 }, () => ({ place: "a", text: "b" }));
  expect(issuesView(issues, true).issues).toHaveLength(10);
  expect(issuesView(issues, false)).toEqual({ title: "", issues: [] });
  expect(overwriteText([2, 3, 4])).toContain("In Woche 2, 3 und 4 hat");
});

test("Die Suche achtet nicht auf Großschreibung", () => {
  expect(searchExercises(exercises, " knie ").map(({ id }) => id)).toEqual(["squat"]);
  expect(findSameName(exercises, "kniebeuge ")?.id).toBe("squat");
  expect(findSameName(exercises, "Knie")).toBeUndefined();
  expect([emptyListText([], []), emptyListText(exercises, [])]).toEqual([
    "Es gibt noch keine Übungen.",
    "Keine Übung gefunden.",
  ]);
});

test("„Weiter“ braucht Name, Kurzbeschreibung und sinnvolle Zahlen", () => {
  const form = { ...emptyTemplateForm, name: "A", description: "B" };
  expect(createStep(findFormProblems(emptyTemplateForm))).toBe("correct");
  expect(createStep(findFormProblems(form))).toBe("create");
  expect(createStep(findFormProblems({ ...form, weeks: "53" }))).toBe("correct");
  expect(createTemplate("x", readForm(form)).weeks).toHaveLength(4);
  expect([steppedCount("weeks", "1", -1), steppedCount("weeks", "", 1)]).toEqual(["1", "1"]);
  expect(steppedCount("workouts", "14", 1)).toBe("14");
});
