import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { type AppContent, emptyContent, type Template } from "../shared";
import { addTemplate } from "./library";
import { listTemplateCards } from "./templateCardView";
import { collectNames, findTemplate, weekView } from "./templateView";

const example: Template = JSON.parse(readFileSync("docs/examples/template.json", "utf8"));
const content = addTemplate(emptyContent, example);

function linesOf(index: number, from: AppContent = content): readonly string[] {
  return weekView(example, index, collectNames(from, example)).workouts.flatMap((workout) =>
    workout.entries.flatMap((entry) => [
      `${workout.title} | ${entry.name} | ${entry.summary}`,
      ...entry.sets.map((set) => `${set.label}: ${set.text}`),
      [entry.rest, entry.partner, entry.note].filter(Boolean).join(" | "),
    ]),
  );
}

test("Die erste Woche zeigt genau, was in der Datei steht", () => {
  expect(linesOf(0)).toEqual([
    "Tag A | Beweglichkeit Hüfte | Abhaken",
    "Arbeitssatz: 1 × Abhaken",
    "Ohne Pause",
    "Tag A | Kniebeuge | Top 82 %, danach 3 × 5 mit 77 %",
    "Aufwärmen: 1 × 8 Wiederholungen, 20 kg",
    "Aufwärmen: 1 × 5 Wiederholungen, 50 % vom ersten Arbeitssatz",
    "Aufwärmen: 1 × 3 Wiederholungen, 65 % von Kniebeuge 1RM",
    "Topsatz: 1 × 3 Wiederholungen, 82 % von Kniebeuge 1RM, RIR 2",
    "Nach dem Topsatz: 3 × 5 Wiederholungen, 77 % von Kniebeuge 1RM",
    "Pause: 3 min | Erst ein schwerer Satz, danach leichter für mehr Wiederholungen.",
    "Tag A | Rudern einarmig | 3 × 8–12 je Seite mit Rudern Startgewicht",
    "Arbeitssatz: 3 × 8–12 Wiederholungen je Seite, Rudern Startgewicht, RIR 1–2",
    "Pause: 1 min | Im Wechsel mit Liegestütz",
    "Tag A | Liegestütz | 2 × Liegestütz Maximum − 3, danach 1 × max",
    "Arbeitssatz: 2 × Liegestütz Maximum − 3 Wiederholungen",
    "Arbeitssatz: 1 × so viele wie möglich",
    "Pause: 1 min | Im Wechsel mit Rudern einarmig",
    "Tag A | Lockeres Gehen | Abhaken, 10 min",
    "Arbeitssatz: 1 × Abhaken, 10 min",
    "Ohne Pause",
    "Tag B | Kastensprung | 3 × 3",
    "Arbeitssatz: 3 × 3 Wiederholungen, Höhe 50 cm",
    "Pause: 1:30 min",
    "Tag B | Bankdrücken | Top 1 × 5, RIR 2, danach 2 × 8 mit 90 % vom Topsatz",
    "Topsatz: 1 × 5 Wiederholungen, Gewicht ohne Vorgabe, RIR 2",
    "Nach dem Topsatz: 2 × 8 Wiederholungen, 90 % vom Topsatz",
    "Pause: 2:30 min | Das Gewicht für den Topsatz nach Gefühl wählen.",
    "Tag B | Klimmzug | Top Körpergewicht + Klimmzug Zusatzgewicht + 2,5 kg, danach 2 × 5 mit Körpergewicht + 5 kg",
    "Aufwärmen: 1 × 3 Wiederholungen, Körpergewicht",
    "Topsatz: 1 × 5 Wiederholungen, Körpergewicht + Klimmzug Zusatzgewicht + 2,5 kg",
    "Nach dem Topsatz: 2 × 5 Wiederholungen, Körpergewicht + 5 kg",
    "Pause: 2:30 min",
    "Tag B | Curl | 2 × 12 mit Curl Startgewicht + 1 kg",
    "Arbeitssatz: 2 × 12 Wiederholungen, Curl Startgewicht + 1 kg",
    "Pause: 1 min",
    "Tag B | Koffertragen | 3 × 30 m je Seite mit Koffertragen Startgewicht",
    "Arbeitssatz: 3 × 30 m je Seite, Koffertragen Startgewicht",
    "Pause: 1 min",
    "Tag B | Seitstütz | 2 × 30 s je Seite",
    "Arbeitssatz: 2 × 30 s je Seite",
    "Pause: 45 s",
  ]);
});

test("Die Testwoche zeigt ihre Versuche und ihren Namen", () => {
  expect(linesOf(1)).toContain(
    "Test | Kniebeuge | Test 1 × 1 mit 100 %, danach Test 1 × 1 mit Kniebeuge 1RM + 2,5 kg",
  );
  expect(linesOf(1)).toContain("Testversuch: 1 × 1 Wiederholung, 100 % von Kniebeuge 1RM");
  const names = collectNames(content, example);
  expect(weekView(example, 1, names)).toMatchObject({
    position: "Woche 2 von 2",
    name: "Testwoche",
    isFirst: false,
    isLast: true,
  });
  expect(weekView(example, 0, names)).toMatchObject({ name: "", isFirst: true, isLast: false });
});

test("Bekannte Übungen heißen wie in der App", () => {
  const exercises = content.exercises.map((exercise) => ({ ...exercise, name: "Anders" }));
  expect(linesOf(0, { ...content, exercises })[0]).toBe("Tag A | Anders | Abhaken");
});

test("Die Übersicht nennt Laufzeit und Wochen, ein gelöschtes Template fehlt", () => {
  expect(listTemplateCards(content)).toMatchObject([
    { id: "beispiel-kraft", name: "Beispiel Kraft", duration: "2 Wochen", weeks: [0, 1] },
  ]);
  expect(findTemplate(content, "beispiel-kraft")).toBe(example);
  expect(findTemplate(content, "fehlt")).toBeUndefined();
});
