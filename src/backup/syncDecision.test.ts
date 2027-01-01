import { expect, test } from "vitest";
import type { BackupFile } from "./backupFiles";
import type { Snapshot } from "./snapshot";
import { decideSync, type SyncBasis } from "./syncDecision";

function snapshotWith(id: string, testEntry = id): Snapshot {
  return { format: 1, id, revision: 1, savedAt: "2027-01-01T12:00:00.000Z", content: { testEntry } };
}

const empty: SyncBasis = {
  snapshot: undefined,
  confirmedId: undefined,
  expectedId: undefined,
  mayOverwriteDamaged: false,
};
const missing: BackupFile = { name: "1", condition: "missing", snapshot: undefined };
const damaged: BackupFile = { name: "2", condition: "damaged", snapshot: undefined };
const own = { ...empty, snapshot: snapshotWith("app") };

test("Ein leerer Ordner bekommt eine Sicherung", () => {
  expect(decideSync(empty, [missing, missing], undefined)).toBe("write");
  expect(decideSync(own, [missing, missing], undefined)).toBe("write");
});

test("Eine leere App wird aus dem Ordner wiederhergestellt", () => {
  expect(decideSync(empty, [], snapshotWith("ordner"))).toBe("restore");
});

test("Ein bekannter Stand im Ordner wird ersetzt", () => {
  expect(decideSync({ ...own, confirmedId: "ordner" }, [], snapshotWith("ordner"))).toBe("write");
  expect(decideSync({ ...own, expectedId: "ordner" }, [], snapshotWith("ordner"))).toBe("write");
});

test("Ein unbekannter Stand im Ordner wird nie ungefragt ersetzt", () => {
  expect(decideSync({ ...own, confirmedId: "alt" }, [], snapshotWith("fremd"))).toBe("askNewer");
});

test("Bei gleichem Inhalt gibt es nichts zu fragen", () => {
  expect(decideSync(own, [], snapshotWith("app"))).toBe("restore");
  expect(decideSync(own, [], snapshotWith("fremd", "app"))).toBe("restore");
});

test("Nur beschädigte Sicherungen werden erst nach Zustimmung ersetzt", () => {
  expect(decideSync(own, [missing, damaged], undefined)).toBe("askDamaged");
  expect(decideSync(empty, [missing, damaged], undefined)).toBe("askDamaged");
  const allowed = { ...own, mayOverwriteDamaged: true };
  expect(decideSync(allowed, [missing, damaged], undefined)).toBe("write");
});
