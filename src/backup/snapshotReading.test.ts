import { expect, test } from "vitest";
import { emptyContent, type Plan } from "../shared";
import { nextSnapshot, serializeSnapshot } from "./snapshot";
import { listSavedSnapshots, readSnapshot, replaceSnapshots } from "./snapshotReading";

const stamp = { id: "a", savedAt: "2027-01-01T12:00:00.000Z" };
const snapshot = nextSnapshot(undefined, emptyContent, stamp);
const old = { ...snapshot, format: 1, content: { testEntry: "Alt" } };

test("Der alte Testeintrag wird zu einem leeren Stand mit derselben Kennung", () => {
  expect(readSnapshot(old)).toEqual(snapshot);
});

test("Ein Stand aus Scheibe 5 behält Templates und Übungen und bekommt leere Pläne", () => {
  const exercises = [{ id: "a", name: "Erfunden", kind: "check" }];
  const second = { ...snapshot, format: 2, content: { templates: [], exercises } };
  expect(readSnapshot(second)).toEqual({
    ...snapshot,
    content: { templates: [], exercises, plans: [] },
  });
});

test("Ein Plan kommt aus der Sicherung unverändert zurück", () => {
  const plan: Plan = {
    id: "p",
    template: {
      format: "toom-training-template",
      version: 1,
      id: "t",
      name: "Erfunden",
      description: "Erfunden",
      goals: [],
      startValues: [{ id: "v", name: "Wert", unit: "kg" }],
      exercises: [],
      weeks: [],
    },
    startDate: "2027-01-04",
    weekdays: ["mon"],
    startValues: [{ savedAt: stamp.savedAt, values: { v: 42.5 } }],
    endedAt: stamp.savedAt,
  };
  const saved = nextSnapshot(undefined, { ...emptyContent, plans: [plan] }, stamp);
  expect(readSnapshot(JSON.parse(serializeSnapshot(saved)))).toEqual(saved);
});

test("Unvollständiges und Neueres wird nicht gelesen", () => {
  const broken = [
    undefined,
    null,
    [],
    "x",
    { ...snapshot, format: 4 },
    { ...snapshot, id: 1 },
    { ...snapshot, content: null },
    { ...snapshot, content: { templates: [] } },
    { ...snapshot, content: { templates: [], exercises: [] } },
    { ...snapshot, content: { templates: [null], exercises: [], plans: [] } },
    { ...snapshot, content: { ...emptyContent, plans: [{}] } },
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
