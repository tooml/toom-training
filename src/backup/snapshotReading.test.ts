import { expect, test } from "vitest";
import { emptyContent } from "../shared";
import { nextSnapshot } from "./snapshot";
import { listSavedSnapshots, readSnapshot, replaceSnapshots } from "./snapshotReading";

const stamp = { id: "a", savedAt: "2027-01-01T12:00:00.000Z" };
const snapshot = nextSnapshot(undefined, emptyContent, stamp);
const old = { ...snapshot, format: 1, content: { testEntry: "Alt" } };

test("Der alte Testeintrag wird zu einem leeren Stand mit derselben Kennung", () => {
  expect(readSnapshot(old)).toEqual(snapshot);
});

test("Unvollständiges und Neueres wird nicht gelesen", () => {
  const broken = [
    undefined,
    null,
    [],
    "x",
    { ...snapshot, format: 3 },
    { ...snapshot, id: 1 },
    { ...snapshot, content: null },
    { ...snapshot, content: { templates: [] } },
    { ...snapshot, content: { templates: [null], exercises: [] } },
    { ...old, content: {} },
  ];
  for (const value of broken) expect(readSnapshot(value)).toBeUndefined();
});

test("Gespeicherte Stände aus Scheibe 4 werden umgestellt, alles andere bleibt", () => {
  const record = { snapshot: old, archive: [old], uploadedId: "a" } as never;
  const snapshots = listSavedSnapshots(record).map(readSnapshot);
  expect(replaceSnapshots(record, snapshots)).toEqual({
    snapshot,
    archive: [snapshot],
    uploadedId: "a",
  });
  expect(replaceSnapshots(undefined, [])).toBeUndefined();
});

test("Unlesbare Daten in der App gelten nicht als leer", () => {
  expect(() => replaceSnapshots({ snapshot }, [undefined])).toThrow("nicht lesen");
});
