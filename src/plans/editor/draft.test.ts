import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { type AppContent, emptyContent, type Exercise, type Template } from "../../shared";
import { addTemplate } from "../library";
import { readTemplate } from "../readTemplate";
import {
  applyEntry,
  closeEntry,
  copyTemplate,
  createTemplate,
  editTemplate,
  isEntryPending,
  listDraftReferences,
  listExercises,
  listOverwrittenWeeks,
  moveOpenEntry,
  openDraft,
  openEntry,
  openNewEntry,
  type OpenEntry,
  removeOpenEntry,
  type TemplateDraft,
  withForm,
  withTemplate,
} from "./draft";
import { findDraftIssues, findSaveStep, isDraftChanged } from "./draftSaving";
import { type SetForm, withAddedSet, withChangedSet, withRestStep } from "./setForm";
import { canRemoveWorkout, removeWeek, removeWorkout, renameWorkout } from "./templateEdits";

const example: Template = JSON.parse(readFileSync("docs/examples/template.json", "utf8"));
const content = addTemplate(emptyContent, example);
const squat: Exercise = { id: "squat", name: "Kniebeuge", kind: "weightReps" };
const exercises = listExercises(content, example);

function entryOf(draft: TemplateDraft): OpenEntry {
  if (!draft.entry) throw new Error("Keine Übung offen");
  return draft.entry;
}

function change(draft: TemplateDraft, patch: Partial<SetForm>, setIndex = 0): TemplateDraft {
  return withForm(draft, withChangedSet(entryOf(draft).form, setIndex, patch));
}

function apply(draft: TemplateDraft, known: AppContent = content): TemplateDraft {
  return applyEntry(draft, entryOf(draft), known);
}

function newDraft(weeks = 4, workouts = 2): TemplateDraft {
  const input = { name: "Kraft", description: "Zwei Tage", weeks, workouts };
  return openDraft(createTemplate("new", input), false);
}

function addSquat(draft: TemplateDraft, patch: Partial<SetForm>): TemplateDraft {
  return apply(change(openNewEntry(draft, 0, squat), patch), emptyContent);
}

const percentSet = { count: "3", reps: "5", weightKind: "percent", percent: "77,5" } as const;

test("Ein neues Template hat leere Trainings und gilt für alle Wochen", () => {
  const draft = newDraft();
  expect(draft.template.weeks.map((week) => week.workouts.map(({ name }) => name))).toEqual(
    Array.from({ length: 4 }, () => ["Tag 1", "Tag 2"]),
  );
  expect([draft.scope, isDraftChanged(draft)]).toEqual(["all", false]);
  expect(findDraftIssues(draft.template, emptyContent)[0]).toEqual({
    place: "Woche 1, Tag 1",
    text: "keine Übung",
  });
});

test("Eine neue Übung mit Prozent steht in allen Wochen und legt ihr 1RM an", () => {
  const { template } = addSquat(newDraft(3, 1), percentSet);
  const sets = [
    {
      type: "normal",
      count: 3,
      reps: 5,
      weight: { type: "percent", startValue: "squat-1rm", percent: 77.5 },
    },
  ];
  expect(template.weeks.map((week) => week.workouts[0]?.exercises)).toEqual(
    Array.from({ length: 3 }, () => [{ exercise: "squat", sets, restSeconds: 120 }]),
  );
  expect(template.startValues).toEqual([{ id: "squat-1rm", name: "Kniebeuge 1RM", unit: "kg" }]);
  expect(readTemplate(JSON.stringify(template)).kind).toBe("valid");
  expect(findDraftIssues(template, emptyContent)).toEqual([]);
});

test("Nutzt nichts mehr das 1RM, verschwinden Startwert und Übung", () => {
  const draft = openEntry(addSquat(newDraft(2, 1), percentSet), 0, 0, [squat]);
  const withoutPercent = apply(change(draft, { weightKind: "none" }), emptyContent);
  expect(withoutPercent.template.startValues).toEqual([]);
  expect(withoutPercent.template.exercises).toEqual([squat]);
  const removed = removeOpenEntry(draft, entryOf(draft));
  expect([removed.template.startValues, removed.template.exercises]).toEqual([[], []]);
});

test("Nur diese Woche ändert nur diese Woche", () => {
  const all = addSquat(newDraft(3, 1), percentSet);
  const week2: TemplateDraft = { ...all, scope: "week", weekIndex: 1 };
  const { template } = apply(change(openEntry(week2, 0, 0, [squat]), { percent: "80" }));
  const percents = template.weeks.map((week) => {
    const weight = week.workouts[0]?.exercises[0]?.sets[0]?.weight;
    return weight?.type === "percent" && weight.percent;
  });
  expect(percents).toEqual([77.5, 80, 77.5]);
  const again = change(openEntry({ ...week2, template, scope: "all" }, 0, 0, [squat]), { reps: "4" });
  expect(listOverwrittenWeeks(again, entryOf(again))).toEqual([1, 3]);
});

test("Wer nur die Pause ändert, ändert keine Sätze", () => {
  const all = addSquat(newDraft(2, 1), percentSet);
  const mixed = apply(
    change(openEntry({ ...all, scope: "week" }, 0, 0, [squat]), { percent: "90" }),
  );
  const opened = openEntry({ ...mixed, scope: "all" }, 0, 0, [squat]);
  const rested = withForm(opened, withRestStep(entryOf(opened).form, 1));
  expect(listOverwrittenWeeks(rested, entryOf(rested))).toEqual([]);
  const entries = apply(rested).template.weeks.map((week) => week.workouts[0]?.exercises[0]);
  expect(entries.map((entry) => entry?.restSeconds)).toEqual([135, 135]);
  expect(entries[0]?.sets).not.toEqual(entries[1]?.sets);
});

test("Ein importiertes Template behält alles, was nicht geändert wurde", () => {
  const draft = openDraft(example, true);
  expect(draft.scope).toBe("week");
  const opened = openEntry(draft, 0, 1, exercises);
  const { template } = apply(change(opened, { rir: "1" }));
  const expected = structuredClone(example) as any;
  expected.weeks[0].workouts[0].exercises[1].sets[0].rir = 1;
  expect(template).toEqual(expected);
});

test("Jede Übung des Beispiels übersteht eine Änderung der Satzzahl", () => {
  example.weeks.forEach((week, weekIndex) =>
    week.workouts.forEach((workout, workoutIndex) =>
      workout.exercises.forEach((entry, entryIndex) => {
        const draft = { ...openDraft(example, true), weekIndex };
        const opened = openEntry(draft, workoutIndex, entryIndex, exercises);
        const { template } = apply(change(opened, { count: "9" }));
        const expected = structuredClone(example) as any;
        expected.weeks[weekIndex].workouts[workoutIndex].exercises[entryIndex].sets[0].count = 9;
        expect(template, entry.exercise).toEqual(expected);
      }),
    ),
  );
});

test("Eine neue Satzgruppe übernimmt die Werte der vorigen", () => {
  const opened = openEntry(openDraft(example, true), 0, 2, exercises);
  const { template } = apply(withForm(opened, withAddedSet(entryOf(opened).form)));
  const sets = template.weeks[0]?.workouts[0]?.exercises[2]?.sets;
  expect(sets?.[1]).toEqual(sets?.[0]);
});

test("Übungen im Wechsel wandern zusammen", () => {
  const order = ({ template }: TemplateDraft) =>
    template.weeks[0]?.workouts[0]?.exercises.map(({ exercise }) => exercise);
  const row = openEntry(openDraft(example, true), 0, 2, exercises);
  const down = moveOpenEntry(row, entryOf(row), 1);
  expect(order(down)).toEqual(["mobility", "squat", "walk", "row", "push-up"]);
  expect(entryOf(down).entryIndex).toBe(3);
  expect(moveOpenEntry(down, entryOf(down), 1).template).toEqual(down.template);
  const walk = openEntry(openDraft(example, true), 0, 4, exercises);
  const up = moveOpenEntry(walk, entryOf(walk), -1);
  expect(order(up)).toEqual(["mobility", "squat", "walk", "row", "push-up"]);
  expect(isEntryPending(up)).toBe(true);
  expect(closeEntry(up).template).toEqual(example);
});

test("Entfernen löst den Wechsel auf", () => {
  const draft = openEntry(openDraft(example, true), 0, 2, exercises);
  const { template } = removeOpenEntry(draft, entryOf(draft));
  const pushUp = template.weeks[0]?.workouts[0]?.exercises[2];
  expect([pushUp?.exercise, pushUp && "pair" in pushUp]).toEqual(["push-up", false]);
  expect(template.startValues.some(({ id }) => id === "row-start")).toBe(false);
  expect(findDraftIssues(template, content)).toEqual([]);
});

test("Eine Übung bringt ihre Ersatzübungen mit", () => {
  const front: Exercise = { id: "front", name: "Frontkniebeuge", kind: "weightReps" };
  const main: Exercise = { ...squat, alternatives: ["front"] };
  const known = { ...emptyContent, exercises: [main, front] };
  const draft = apply(change(openNewEntry(newDraft(1, 1), 0, main), { reps: "5" }), known);
  expect(draft.template.exercises).toEqual([main, front]);
  expect(findDraftIssues(draft.template, known)).toEqual([]);
});

test("Der Bezug beginnt mit dem 1RM, das die Übung schon nutzt", () => {
  const renamed: Template = JSON.parse(JSON.stringify(example).replaceAll("squat-1rm", "max"));
  expect(listDraftReferences(content, renamed, squat)[0]).toEqual({
    id: "max",
    name: "Kniebeuge 1RM",
  });
  const names = listDraftReferences(content, example, squat).map(({ name }) => name);
  expect(names).toContain("Bankdrücken 1RM");
  expect(new Set(names).size).toBe(names.length);
});

test("Wochen und Trainings lassen sich löschen, aber nie das letzte", () => {
  const { template } = newDraft(2, 1);
  const place = { weekIndex: 1, workoutIndex: 0 };
  expect(canRemoveWorkout(template, place, "week")).toBe(false);
  const more = removeWorkout(newDraft(2, 2).template, { weekIndex: 0, workoutIndex: 1 }, "week");
  expect(more.weeks.map((week) => week.workouts.length)).toEqual([1, 2]);
  expect(canRemoveWorkout(more, place, "week")).toBe(true);
  expect(canRemoveWorkout(more, place, "all")).toBe(false);
  expect(removeWorkout(more, { ...place, workoutIndex: 1 }, "all")).toEqual(template);
  expect(removeWeek(more, 1).weeks).toHaveLength(1);
  expect(renameWorkout(more, place, "all", "A").weeks.map((week) => week.workouts[0]?.name)).toEqual(["A", "A"]);
  const last: TemplateDraft = { ...newDraft(2, 1), weekIndex: 1 };
  expect(withTemplate(last, removeWeek(last.template, 1)).weekIndex).toBe(0);
});

test("Fehlendes wird mit der Stelle genannt", () => {
  const draft = addSquat(newDraft(1, 1), { weightKind: "percent" });
  const named = renameWorkout(draft.template, { weekIndex: 0, workoutIndex: 0 }, "all", "");
  expect(findDraftIssues({ ...named, name: "", description: "" }, emptyContent)).toEqual([
    { place: "Template", text: "Name fehlt" },
    { place: "Template", text: "Kurzbeschreibung fehlt" },
    { place: "Woche 1, Tag 1", text: "Name fehlt" },
    { place: "Woche 1, Tag 1, Kniebeuge, Satz 1", text: "Wiederholungen fehlen" },
    { place: "Woche 1, Tag 1, Kniebeuge, Satz 1, Gewicht", text: "Prozentwert fehlt" },
  ]);
});

test("Gefragt wird nur, wenn sich das gespeicherte Template inzwischen geändert hat", () => {
  const draft = openDraft(example, true);
  expect(findSaveStep(draft, content)).toBe("save");
  expect(findSaveStep(draft, emptyContent)).toBe("ask");
  const replaced = addTemplate(content, { ...example, name: "Anders" });
  expect(findSaveStep(draft, replaced)).toBe("ask");
  const copy = openDraft(copyTemplate(example, "copy"), false);
  expect(findSaveStep(copy, content)).toBe("save");
  expect(copy.template.name).toBe(`${example.name} (Kopie)`);
  expect(findSaveStep(newDraft(), content)).toBe("correct");
});

test("Nach dem Zurückgehen ohne Eingabe bleibt eine Änderung am Template erhalten", () => {
  const stored = openEntry(openDraft(example, true), 0, 0, exercises);
  const added = openNewEntry(openDraft(example, true), 0, squat);
  for (const opened of [stored, added]) {
    const changed = editTemplate(opened, (template) => removeWeek(template, 1));
    expect(isEntryPending(changed)).toBe(false);
    expect(closeEntry(changed).template.weeks).toHaveLength(example.weeks.length - 1);
  }
});

test("Offene Eingaben an einer Übung überstehen eine Änderung am Template", () => {
  const opened = openEntry(openDraft(example, true), 0, 0, exercises);
  const pending = change(opened, { count: "9" });
  const changed = editTemplate(pending, (template) => ({ ...template, name: "Anders" }));
  expect(isEntryPending(changed)).toBe(true);
  expect(entryOf(changed).form).toEqual(entryOf(pending).form);
});

test("Ersatzübungen einer ungenutzten Übung bleiben im Template", () => {
  const main: Exercise = { id: "main", name: "Haupt", kind: "reps" };
  const spare: Exercise = { id: "spare", name: "Ersatz", kind: "reps" };
  const unused: Exercise = { id: "unused", name: "Ungenutzt", kind: "reps", alternatives: ["spare"] };
  const entries = [main, spare].map(({ id }) => ({
    exercise: id,
    sets: [{ type: "normal", reps: 5 }] as const,
    restSeconds: 60,
  }));
  const template: Template = {
    ...newDraft(1, 1).template,
    exercises: [main, spare, unused],
    weeks: [{ workouts: [{ name: "Tag 1", exercises: entries }] }],
  };
  const opened = openEntry(openDraft(template, true), 0, 1, template.exercises);
  const removed = removeOpenEntry(opened, entryOf(opened)).template;
  expect(removed.exercises).toEqual(template.exercises);
  expect(findDraftIssues(removed, emptyContent)).toEqual([]);
});

test("Startwerte mit gleichem Namen stehen beide als Bezug zur Wahl", () => {
  const sets = ["first", "second"].map(
    (startValue) =>
      ({ type: "normal", reps: 5, weight: { type: "percent", startValue, percent: 80 } }) as const,
  );
  const template: Template = {
    ...newDraft(1, 1).template,
    startValues: [
      { id: "first", name: "Maximum", unit: "kg" },
      { id: "second", name: "Maximum", unit: "kg" },
    ],
    exercises: [squat],
    weeks: [
      { workouts: [{ name: "Tag 1", exercises: [{ exercise: "squat", sets, restSeconds: 60 }] }] },
    ],
  };
  const ids = listDraftReferences(emptyContent, template, squat).map(({ id }) => id);
  expect(ids).toEqual(["first", "second", "squat-1rm"]);
});
