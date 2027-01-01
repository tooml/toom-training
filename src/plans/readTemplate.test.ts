import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { readTemplate } from "./readTemplate";

const exampleText = readFileSync("docs/examples/template.json", "utf8");

// Die Tests verändern das Beispiel absichtlich falsch.
type Loose = any;

function issuesAfter(change: (template: Loose) => void): readonly string[] {
  const template = JSON.parse(exampleText);
  change(template);
  const reading = readTemplate(JSON.stringify(template));
  return reading.kind === "invalid"
    ? reading.issues.map((issue) => `${issue.place}: ${issue.text}`)
    : [reading.kind];
}

const dayA = (template: Loose) => template.weeks[0].workouts[0].exercises;
const dayB = (template: Loose) => template.weeks[0].workouts[1].exercises;

describe("readTemplate", () => {
  it("nimmt das Beispiel unverändert an", () => {
    expect(readTemplate(exampleText)).toEqual({
      kind: "valid",
      template: JSON.parse(exampleText),
    });
  });

  it.each(["", "kein JSON", "null", "[]", "42", "{}", '{"format":"etwas"}'])(
    "erkennt, dass %j kein Template ist",
    (text) => {
      expect(readTemplate(text)).toEqual({ kind: "notTemplate" });
    },
  );

  it("bittet bei einer neueren Version um ein Update, auch mit unbekannten Feldern", () => {
    const text = JSON.stringify({ format: "toom-training-template", version: 2, neu: 1 });
    expect(readTemplate(text)).toEqual({ kind: "tooNew" });
  });

  it.each<[string, (template: Loose) => void, string]>([
    ["fehlende Wiederholungen", (t) => delete dayA(t)[1].sets[0].reps, "Woche 1, Tag 1, Kniebeuge, Satz 1: Wiederholungen fehlen"],
    ["fehlenden Namen", (t) => delete t.name, "Template: Name fehlt"],
    ["leeren Namen", (t) => (t.name = " "), "Template: Name ist falsch, erwartet: ein Text"],
    ["Version als Text", (t) => (t.version = "1"), "Template: Version ist falsch, erwartet: 1"],
    ["keine Wochen", (t) => (t.weeks = []), "Template: Wochen sind falsch, erwartet: eine Liste mit mindestens einem Eintrag"],
    ["unbekanntes Feld", (t) => (dayA(t)[1].pause = 3), "Woche 1, Tag 1, Kniebeuge: Unbekannte Angabe „pause“"],
    ["Feldnamen von Object", (t) => (t.constructor = 3), "Template: Unbekannte Angabe „constructor“"],
    ["null als Woche", (t) => (t.weeks[1] = null), "Woche 2: Eintrag ist falsch, erwartet: Angaben in geschweiften Klammern"],
    ["null als Gewicht", (t) => (dayA(t)[1].sets[0].weight = null), "Woche 1, Tag 1, Kniebeuge, Satz 1, Gewicht: Eintrag ist falsch, erwartet: Angaben in geschweiften Klammern"],
    ["falsche Zahl", (t) => (dayA(t)[1].restSeconds = "90"), "Woche 1, Tag 1, Kniebeuge: Pause ist falsch, erwartet: eine Zahl ab 0"],
    ["unsicheren Link", (t) => (t.exercises[0].link = "http://example.com"), "Übung 1 (Kniebeuge): Link ist falsch, erwartet: eine Adresse mit https://"],
    ["Gewicht beim Zeithalten", (t) => (dayB(t)[5].sets[0].weight = { type: "fixed", kg: 5 }), "Woche 1, Tag 2, Seitstütz, Satz 1: Unbekannte Angabe „weight“"],
    ["Satztyp beim Aufwärmen", (t) => (dayA(t)[1].warmup[0].type = "top"), "Woche 1, Tag 1, Kniebeuge, Aufwärmsatz 1: Unbekannte Angabe „type“"],
    ["umgedrehten Bereich", (t) => (dayA(t)[2].sets[0].rir = { from: 2, to: 1 }), "Woche 1, Tag 1, Rudern einarmig, Satz 1: Reserve (RIR) ist falsch, erwartet: eine Zahl ab 0 oder ein Bereich"],
    ["doppelte Übung", (t) => t.exercises.push(t.exercises[2]), "Übung 13 (Bankdrücken): Die ID „bench-press“ gibt es schon"],
    ["doppelten Startwert", (t) => t.startValues.push(t.startValues[0]), "Startwert 7 (Kniebeuge 1RM): Die ID „squat-1rm“ gibt es schon"],
    ["unbekannte Übung", (t) => (dayA(t)[1].exercise = "fehlt"), "Woche 1, Tag 1, Übung 2: Die Übung „fehlt“ fehlt in der Liste der Übungen"],
    ["unbekannte Ersatzübung", (t) => (t.exercises[0].alternatives = ["fehlt"]), "Übung 1 (Kniebeuge): Die Übung „fehlt“ fehlt in der Liste der Übungen"],
    ["unbekannten Startwert", (t) => (dayA(t)[1].sets[0].weight.startValue = "fehlt"), "Woche 1, Tag 1, Kniebeuge, Satz 1, Gewicht: Der Startwert „fehlt“ fehlt in der Liste der Startwerte"],
    ["Gewicht aus Wiederholungen", (t) => (dayA(t)[1].sets[0].weight.startValue = "push-up-max"), "Woche 1, Tag 1, Kniebeuge, Satz 1, Gewicht: Der Startwert „push-up-max“ braucht hier die Einheit „kg“"],
    ["Wiederholungen aus Gewicht", (t) => (dayA(t)[3].sets[0].reps.startValue = "squat-1rm"), "Woche 1, Tag 1, Liegestütz, Satz 1: Der Startwert „squat-1rm“ braucht hier die Einheit „reps“"],
    ["Zusatzgewicht aus Wiederholungen", (t) => (dayB(t)[2].sets[0].weight.added.startValue = "push-up-max"), "Woche 1, Tag 2, Klimmzug, Satz 1, Gewicht, Zusatzgewicht: Der Startwert „push-up-max“ braucht hier die Einheit „kg“"],
    ["Richtwert ohne later", (t) => (t.startValues[0].guide = 80), "Startwert 1 (Kniebeuge 1RM): Ein Richtwert geht nur zusammen mit „later“"],
    ["Gewichtsschritt ohne Gewicht", (t) => (t.exercises[6].weightStep = 2), "Übung 7 (Liegestütz): Diese Art hat keinen Gewichtsschritt"],
    ["halben Wechsel", (t) => delete dayA(t)[2].pair, "Woche 1, Tag 1: Zum Wechsel „A“ gehören genau zwei Übungen direkt nacheinander"],
    ["getrennten Wechsel", (t) => dayA(t).splice(3, 0, dayA(t)[0]), "Woche 1, Tag 1: Zum Wechsel „A“ gehören genau zwei Übungen direkt nacheinander"],
    ["Prozent vom Topsatz ohne Topsatz", (t) => (dayB(t)[1].sets[0].type = "normal"), "Woche 1, Tag 2, Bankdrücken, Satz 2, Gewicht: Davor steht kein Topsatz"],
    ["Prozent vom Topsatz beim Aufwärmen", (t) => (dayA(t)[1].warmup[0].weight = { type: "topSet", percent: 50 }), "Woche 1, Tag 1, Kniebeuge, Aufwärmsatz 1, Gewicht: Davor steht kein Topsatz"],
    ["Prozent vom Topsatz bei Körpergewicht", (t) => (dayB(t)[2].sets[1].weight = { type: "topSet", percent: 90 }), "Woche 1, Tag 2, Klimmzug, Satz 2, Gewicht: Prozent vom Topsatz geht nicht bei Körpergewicht"],
    ["Prozent vom ersten Satz im Arbeitssatz", (t) => (dayA(t)[1].sets[1].weight = { type: "firstSet", percent: 90 }), "Woche 1, Tag 1, Kniebeuge, Satz 2, Gewicht: Prozent vom ersten Satz geht nur bei Aufwärmsätzen"],
    ["Prozent vom ersten Satz bei Körpergewicht", (t) => (dayB(t)[2].warmup[0].weight = { type: "firstSet", percent: 50 }), "Woche 1, Tag 2, Klimmzug, Aufwärmsatz 1, Gewicht: Prozent vom ersten Satz geht nicht bei Körpergewicht"],
  ])("nennt genau die Stelle für: %s", (_name, change, expected) => {
    expect(issuesAfter(change)).toEqual([expected]);
  });

  it("meldet bei unbekannter Art eines Gewichts nur die Art", () => {
    const issues = issuesAfter((t) => (dayA(t)[1].sets[0].weight.type = "prozent"));
    expect(issues).toHaveLength(1);
    expect(issues[0]).toContain("Satz 1, Gewicht: Art des Gewichts („type“) ist falsch");
  });

  it("lehnt Prozent als Zusatzgewicht ab", () => {
    const issues = issuesAfter((t) => (dayB(t)[2].sets[0].weight.added.type = "percent"));
    expect(issues).toEqual([
      "Woche 1, Tag 2, Klimmzug, Satz 1, Gewicht, Zusatzgewicht: Art des Gewichts („type“) ist falsch, erwartet: „fixed“ oder „startValue“",
    ]);
  });

  it("nennt mehrere Fehler auf einmal", () => {
    const issues = issuesAfter((t) => {
      delete t.description;
      delete t.weeks[1].workouts[0].name;
    });
    expect(issues).toEqual(["Template: Kurzbeschreibung fehlt", "Woche 2, Tag 1: Name fehlt"]);
  });

  it.each([null, 0, "x", [], {}, [null], true])(
    "stürzt an keiner Stelle ab, wenn dort %j steht",
    (junk) => {
      const paths: (string | number)[][] = [];
      const collect = (value: unknown, path: (string | number)[]) => {
        if (path.length > 0) paths.push(path);
        if (typeof value !== "object" || value === null) return;
        for (const [key, child] of Object.entries(value)) collect(child, [...path, key]);
      };
      collect(JSON.parse(exampleText), []);
      for (const path of paths) {
        const template = JSON.parse(exampleText);
        const parent = path.slice(0, -1).reduce((value: Loose, key) => value[key], template);
        parent[path.at(-1) as string] = junk;
        expect(() => readTemplate(JSON.stringify(template))).not.toThrow();
      }
    },
  );
});
