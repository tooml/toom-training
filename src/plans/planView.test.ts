import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { emptyContent, type Plan, type Template } from "../shared";
import { addTemplate } from "./library";
import { canChangeValues, chooseResumeStep, listWeekRows, planStatusView, sortPlans } from "./planCardView";
import { endRunningPlan, startPlan } from "./planLibrary";
import { nextPosition, plannedWorkouts, togglePosition, workoutsWith } from "./planView";
import { chooseChangeStep, listChangedSets, previewNote } from "./valuePreview";

const example: Template = JSON.parse(readFileSync("docs/examples/template.json", "utf8"));
const values = { "squat-1rm": 110, "pull-up-extra": 10, "push-up-max": 20 };
const content = startPlan(
  addTemplate(emptyContent, example),
  example,
  { startDate: "2027-01-04", weekdays: ["mon", "wed", "fri"], startValues: values },
  { id: "a", savedAt: "2027-01-01T12:00:00.000Z" },
);
const plan: Plan = content.plans[0]!;

function linesOf(week: number, day: number): readonly string[] {
  return plannedWorkouts(plan, { week, day }).flatMap((workout) =>
    workout.entries.flatMap((entry) => [
      `${entry.name} | ${entry.summary}`,
      ...entry.sets.map((set) => `${set.label}: ${set.text}`),
    ]),
  );
}

test("Ein Training zeigt ausgerechnete Werte und was noch zu finden ist", () => {
  expect(linesOf(0, 0)).toEqual([
    "Beweglichkeit Hüfte | Abhaken",
    "Arbeitssatz: 1 × Abhaken",
    "Kniebeuge | Top 90 kg, danach 3 × 5 mit 85 kg",
    "Aufwärmen: 1 × 8 Wiederholungen, 20 kg",
    "Aufwärmen: 1 × 5 Wiederholungen, 45 kg",
    "Aufwärmen: 1 × 3 Wiederholungen, 72,5 kg",
    "Topsatz: 1 × 3 Wiederholungen, 90 kg, RIR 2",
    "Nach dem Topsatz: 3 × 5 Wiederholungen, 85 kg",
    "Rudern einarmig | 3 × 8–12 je Seite, Startgewicht finden (Richtwert 20–30 kg)",
    "Arbeitssatz: 3 × 8–12 Wiederholungen je Seite, Startgewicht finden (Richtwert 20–30 kg), RIR 1–2",
    "Liegestütz | 2 × 17, danach 1 × max",
    "Arbeitssatz: 2 × 17 Wiederholungen",
    "Arbeitssatz: 1 × so viele wie möglich",
    "Lockeres Gehen | Abhaken, 10 min",
    "Arbeitssatz: 1 × Abhaken, 10 min",
  ]);
});

test("Unbekanntes Topsatz-Gewicht, Körpergewicht und fehlender Richtwert", () => {
  const lines = linesOf(0, 1);
  expect(lines).toContain("Bankdrücken | Top 1 × 5, RIR 2, danach 2 × 8 mit 90 % vom Topsatz");
  expect(lines).toContain(
    "Klimmzug | Top Körpergewicht + 12,5 kg, danach 2 × 5 mit Körpergewicht + 5 kg",
  );
  expect(lines).toContain("Curl | 2 × 12, Startgewicht finden");
});

test("Fehlen alle Werte, bleibt bei Prozent die Vorgabe stehen", () => {
  const [first] = workoutsWith(plan, { week: 0, day: 0 }, new Map());
  expect(first!.entries[1]!.sets.at(-1)!.text).toBe(
    "3 × 5 Wiederholungen, 77 % von Kniebeuge 1RM",
  );
  expect(first!.entries[3]!.summary).toBe("2 × Startwert finden, danach 1 × max");
});

test("Die Karte nennt Stand, Zeitraum und Trainingstage", () => {
  expect(planStatusView(plan, nextPosition(plan))).toEqual({
    id: "a",
    name: "Beispiel Kraft",
    isRunning: true,
    badge: "Läuft",
    period: "Seit 4. Januar 2027 · Mo, Mi, Fr",
    position: "Woche 1 von 2",
    weeks: [true, false],
  });
  const ended = endRunningPlan(content, "2027-02-10T12:00:00.000Z").plans[0]!;
  expect(planStatusView(ended, nextPosition(ended))).toMatchObject({
    isRunning: false,
    badge: "Abgeschlossen",
    period: "Start 4. Januar 2027, beendet 10. Februar 2027",
    position: "",
  });
  expect([canChangeValues(plan), canChangeValues(ended)]).toEqual([true, false]);
});

test("Vor dem Fortsetzen wird nur gefragt, wenn schon ein Plan läuft", () => {
  expect(chooseResumeStep(plan)).toBe("ask");
  expect(chooseResumeStep(undefined)).toBe("resume");
});

test("Der laufende Plan steht vorn, danach der zuletzt gestartete", () => {
  const plans = [
    { ...plan, id: "alt", endedAt: "x" },
    { ...plan, id: "neuer", endedAt: "x" },
    { ...plan, id: "läuft" },
  ];
  expect(sortPlans({ ...content, plans }).map(({ id }) => id)).toEqual(["läuft", "neuer", "alt"]);
});

test("Die Wochen zeigen das nächste und das geöffnete Training", () => {
  const rows = listWeekRows(plan, nextPosition(plan), { week: 1, day: 0 });
  expect(rows.map(({ title, isOpen }) => [title, isOpen])).toEqual([
    ["Woche 1", false],
    ["Woche 2, Testwoche", true],
  ]);
  expect(rows[0]!.fields.map(({ label, isNext }) => [label, isNext])).toEqual([
    ["Tag A", true],
    ["Tag B", false],
  ]);
  expect(togglePosition({ week: 1, day: 0 }, { week: 1, day: 0 })).toBeUndefined();
  expect(togglePosition({ week: 1, day: 0 }, { week: 0, day: 0 })).toEqual({ week: 0, day: 0 });
});

test("Die Vorschau zeigt nur, was sich am nächsten Training ändert", () => {
  const before = plannedWorkouts(plan, nextPosition(plan));
  const changed = new Map(Object.entries({ ...values, "push-up-max": 22 }));
  const changes = listChangedSets(before, workoutsWith(plan, nextPosition(plan), changed));
  expect(changes).toEqual([
    {
      exercise: "Liegestütz",
      label: "Arbeitssatz",
      before: "2 × 17 Wiederholungen",
      after: "2 × 19 Wiederholungen",
    },
  ]);
  expect(previewNote([], changes)).toBe("");
  expect(previewNote([], [])).toContain("ändert sich nichts");
  expect(previewNote(["Fehler"], changes)).toContain("sobald alle Werte stimmen");
});

test("Unveränderte Werte werden nicht noch einmal gespeichert", () => {
  const current = new Map(Object.entries(values));
  expect(chooseChangeStep([], current, values)).toBe("close");
  expect(chooseChangeStep([], current, { ...values, "row-start": 20 })).toBe("save");
  expect(chooseChangeStep([], current, { "squat-1rm": 110 })).toBe("save");
  expect(chooseChangeStep(["Fehler"], current, values)).toBe("correct");
});
