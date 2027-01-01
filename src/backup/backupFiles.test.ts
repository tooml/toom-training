import { expect, test } from "vitest";
import { newestBackup, nextFileName, parseBackup, requireWritten } from "./backupFiles";
import { serializeSnapshot, type Snapshot } from "./snapshot";

function snapshotWith(id: string, revision: number): Snapshot {
  return {
    format: 1,
    id,
    revision,
    savedAt: "2027-01-01T12:00:00.000Z",
    content: { testEntry: `Erfunden ${id}` },
  };
}

function fileWith(name: string, id: string, revision: number) {
  return parseBackup(name, serializeSnapshot(snapshotWith(id, revision)));
}

test("Eine Sicherung lässt sich unverändert wieder lesen", () => {
  expect(fileWith("1", "a", 3).snapshot).toEqual(snapshotWith("a", 3));
});

test("Fehlende und leere Dateien gelten als fehlend", () => {
  expect(parseBackup("1", undefined).condition).toBe("missing");
  expect(parseBackup("1", "\n").condition).toBe("missing");
});

test("Abgeschnittene und fremde Inhalte gelten als beschädigt", () => {
  const cut = serializeSnapshot(snapshotWith("a", 3)).slice(0, 40);
  for (const text of [cut, "null", "{}", '{"format":2}', "kein JSON"]) {
    expect(parseBackup("1", text).condition).toBe("damaged");
  }
});

test("Der höchste Stand ist der neueste, beschädigte zählen nicht", () => {
  const files = [fileWith("1", "a", 3), fileWith("2", "b", 4)];
  expect(newestBackup(files)?.id).toBe("b");
  expect(newestBackup([fileWith("1", "a", 3), parseBackup("2", "kaputt")])?.id).toBe("a");
  expect(newestBackup([parseBackup("1", undefined), parseBackup("2", "kaputt")])).toBeUndefined();
});

test("Geschrieben wird nie in die Datei mit dem neuesten Stand", () => {
  const files = [fileWith("1", "a", 5), fileWith("2", "b", 4)];
  expect(nextFileName(files, files[0]?.snapshot)).toBe("2");
  const damaged = [parseBackup("1", "kaputt"), fileWith("2", "b", 4)];
  expect(nextFileName(damaged, damaged[1]?.snapshot)).toBe("1");
  expect(nextFileName([parseBackup("1", undefined), parseBackup("2", undefined)], undefined)).toBe("1");
});

test("Eine unvollständig geschriebene Datei fällt auf", () => {
  expect(() => requireWritten(parseBackup("1", "kap"), snapshotWith("a", 1))).toThrow();
  expect(() => requireWritten(fileWith("1", "a", 1), snapshotWith("a", 1))).not.toThrow();
});
