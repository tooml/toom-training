import { expect, test } from "vitest";
import type { RemoteFile } from "./githubReplies";
import type { Snapshot } from "./snapshot";
import { decideSync, type SyncBasis } from "./syncDecision";

function snapshotWith(id: string, exerciseId = id): Snapshot {
  const exercises = [{ id: exerciseId, name: "Erfunden", kind: "check" }] as const;
  const content = { templates: [], exercises, plans: [] };
  return { format: 3, id, revision: 1, savedAt: "2027-01-01T12:00:00.000Z", content };
}

function remote(snapshot: Snapshot): RemoteFile {
  return { condition: "valid", snapshot, sha: "s" };
}

const empty: SyncBasis = {
  snapshot: undefined,
  archive: [],
  uploadedId: undefined,
  attemptedId: undefined,
  mayOverwriteDamaged: false,
};
const own = { ...empty, snapshot: snapshotWith("app") };
const missing: RemoteFile = { condition: "missing", snapshot: undefined, sha: undefined };
const damaged: RemoteFile = { condition: "damaged", snapshot: undefined, sha: "s" };

test("Ein leeres Repo bekommt erst mit dem ersten Eintrag eine Sicherung", () => {
  expect(decideSync(empty, missing)).toBe("nothing");
  expect(decideSync(own, missing)).toBe("write");
});

test("Eine leere App wird wiederhergestellt", () => {
  expect(decideSync(empty, remote(snapshotWith("github")))).toBe("restore");
});

test("Ein bekannter Stand wird ersetzt", () => {
  expect(decideSync({ ...own, uploadedId: "github" }, remote(snapshotWith("github")))).toBe("write");
  expect(decideSync({ ...own, attemptedId: "github" }, remote(snapshotWith("github")))).toBe("write");
});

test("Ein unbekannter Stand wird nie ungefragt ersetzt", () => {
  const known = { ...own, uploadedId: "alt", attemptedId: "app", archive: [snapshotWith("x")] };
  expect(decideSync(known, remote(snapshotWith("fremd")))).toBe("askOther");
});

test("Bei gleichem Inhalt gibt es nichts zu fragen", () => {
  expect(decideSync(own, remote(snapshotWith("app")))).toBe("restore");
  expect(decideSync(own, remote(snapshotWith("fremd", "app")))).toBe("restore");
});

test("Ein abgelöster Stand der App kommt noch in den Verlauf", () => {
  const taken = { ...own, uploadedId: "github", archive: [snapshotWith("abgelöst")] };
  expect(decideSync(taken, remote(snapshotWith("github", "app")))).toBe("write");
});

test("Beschädigtes wird erst nach Zustimmung ersetzt", () => {
  expect(decideSync(own, damaged)).toBe("askDamaged");
  expect(decideSync(empty, damaged)).toBe("askDamaged");
  expect(decideSync({ ...own, mayOverwriteDamaged: true }, damaged)).toBe("write");
});

test("Eine zu neue Sicherung bleibt unberührt", () => {
  const tooNew: RemoteFile = { condition: "tooNew", snapshot: undefined, sha: "s" };
  expect(decideSync({ ...own, mayOverwriteDamaged: true }, tooNew)).toBe("refuse");
  expect(decideSync(empty, tooNew)).toBe("refuse");
});
