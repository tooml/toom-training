import { expect, test } from "vitest";
import { emptyContent, type AppContent } from "../shared";
import {
  type BackupState,
  changedState,
  connectedState,
  initialState,
  keptState,
  loadedState,
  recordOf,
  settledState,
  syncFailure,
  takenState,
  uploadedState,
} from "./backupState";
import { nextSnapshot, supersede } from "./snapshot";

const stamp = { id: "neu", savedAt: "2027-01-01T12:00:00.000Z" };
const oldContent: AppContent = {
  ...emptyContent,
  exercises: [{ id: "alt", name: "Alt", kind: "check" }],
};
const older = nextSnapshot(undefined, oldContent, { ...stamp, id: "alt" });
const newer = nextSnapshot(older, emptyContent, stamp);
const connection = { repo: "konto/name", token: "github_pat_ERFUNDEN" };
const state: BackupState = { ...initialState, snapshot: newer, connection, repo: connection.repo };

test("Jede Änderung erhöht den Stand", () => {
  expect([older.revision, newer.revision]).toEqual([1, 2]);
});

test("Ein behaltener Stand gilt danach als der neueste", () => {
  const kept = supersede(older, { ...newer, revision: 9 }, { ...stamp, id: "behalten" });
  expect(kept).toMatchObject({ id: "behalten", revision: 10, content: oldContent });
});

test("Nur ein neuerer gespeicherter Stand wird übernommen", () => {
  const record = { snapshot: older };
  expect(loadedState(initialState, record, undefined, stamp)).toMatchObject({
    snapshot: older,
    storedId: "alt",
  });
  expect(loadedState(state, record, undefined, stamp)).not.toHaveProperty("snapshot");
  expect(loadedState(initialState, undefined, undefined, stamp)).not.toHaveProperty("snapshot");
});

test("Was nur im Ordner gesichert war, gilt bei GitHub als nicht gesichert", () => {
  const record = { snapshot: older, confirmedId: "alt", expectedId: "alt" };
  expect(loadedState(initialState, record, undefined, stamp)).toMatchObject({
    snapshot: older,
    archive: [],
    uploadedId: undefined,
    attemptedId: undefined,
  });
});

test("Der Token gehört nicht zu den gespeicherten Trainingsdaten", () => {
  expect(JSON.stringify(recordOf(state))).not.toContain(connection.token);
});

test("Die älteste ausstehende Änderung zählt", () => {
  const since = "2026-12-30T12:00:00.000Z";
  expect(changedState(state, newer).pendingSince).toBe(stamp.savedAt);
  expect(changedState({ ...state, pendingSince: since }, newer).pendingSince).toBe(since);
});

test("Eine Eingabe während des Hochladens bleibt ausstehend", () => {
  const later = { ...stamp, savedAt: "2027-01-01T12:05:00.000Z" };
  expect(uploadedState({ ...state, pendingSince: "x" }, older, later)).toMatchObject({
    uploadedId: "alt",
    pendingSince: newer.savedAt,
  });
  expect(uploadedState(state, newer, later)).toMatchObject({
    uploadedAt: later.savedAt,
    pendingSince: undefined,
  });
});

test("Was sich nicht speichern ließ, wird zurückgenommen", () => {
  const before = { ...state, snapshot: older, pendingSince: "x" };
  const failed = { ...state, pendingSince: "x", saveError: "Voll" };
  expect(settledState(before, failed, newer)).toEqual({
    snapshot: older,
    pendingSince: "x",
    saveError: "",
  });
  expect(settledState(before, { ...failed, saveError: "" }, newer)).toEqual({});
  expect(settledState(before, { ...failed, snapshot: older }, newer)).toEqual({});
});

test("Nur ein anderes Repo setzt das Wissen über die Sicherung zurück", () => {
  const known = { ...state, uploadedId: "alt" };
  expect(connectedState(known, connection)).not.toHaveProperty("uploadedId");
  expect(connectedState(known, { ...connection, repo: "konto/anderes" })).toMatchObject({
    repo: "konto/anderes",
    uploadedId: undefined,
  });
});

test("Beim Wechsel zum Stand von GitHub geht der eigene nicht verloren", () => {
  const taken = supersede(older, newer, { ...stamp, id: "genommen" });
  expect(takenState(state, taken, older, stamp)).toMatchObject({
    snapshot: taken,
    archive: [newer],
    uploadedId: "alt",
  });
  expect(keptState(state, newer, older, stamp)).toMatchObject({
    snapshot: newer,
    attemptedId: "alt",
  });
});

test("Nach dem Trennen ist ein später Fehler ohne Bedeutung", () => {
  expect(syncFailure({ ...state, connection: undefined }, "token", stamp)).toEqual({});
  expect(syncFailure(state, "busy", stamp)).toMatchObject({ problem: "busy", failedTries: 1 });
});
