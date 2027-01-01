import { expect, test } from "vitest";
import {
  createTestContent,
  describeTestContent,
  parseTestContent,
  serializeTestContent,
} from "./testContent";

test("Geschriebener Inhalt lässt sich unverändert wieder lesen", () => {
  const content = createTestContent(new Date("2027-01-01T12:00:00Z"));
  expect(parseTestContent(serializeTestContent(content))).toEqual(content);
});

test("Ein außerhalb der App geänderter Text wird übernommen", () => {
  const source = '{"text":"Geändert","writtenAt":"2027-01-01T12:00:00.000Z"}';
  expect(parseTestContent(source).text).toBe("Geändert");
});

test("Ein unbrauchbarer Inhalt ist ein Fehler", () => {
  for (const source of ["", "kein JSON", "null", "{}", '{"text":1,"writtenAt":"x"}']) {
    expect(() => parseTestContent(source)).toThrow();
  }
});

test("Die Anzeige nennt Text und Uhrzeit", () => {
  const shown = describeTestContent({ text: "Hallo", writtenAt: "2027-01-01T12:34:56" });
  expect(shown).toContain("„Hallo“");
  expect(shown).toContain("12:34:56");
});

test("Eine unlesbare Uhrzeit bleibt, wie sie ist", () => {
  expect(describeTestContent({ text: "Hallo", writtenAt: "gestern" })).toContain("gestern");
});
