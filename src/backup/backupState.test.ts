import { expect, test } from "vitest";
import { initialState, loadedState, pickFailure, syncFailure } from "./backupState";
import { nextSnapshot, supersede } from "./snapshot";

const stamp = { id: "neu", savedAt: "2027-01-01T12:00:00.000Z" };
const older = nextSnapshot(undefined, { testEntry: "Alt" }, { ...stamp, id: "alt" });
const newer = nextSnapshot(older, { testEntry: "Neu" }, stamp);

test("Jede Änderung erhöht den Stand", () => {
  expect([older.revision, newer.revision]).toEqual([1, 2]);
});

test("Ein behaltener Stand gilt danach als der neueste", () => {
  const kept = supersede(older, { ...newer, revision: 9 }, { ...stamp, id: "behalten" });
  expect(kept).toMatchObject({ id: "behalten", revision: 10, content: { testEntry: "Alt" } });
});

test("Nur ein neuerer gespeicherter Stand wird übernommen", () => {
  const record = { snapshot: older, confirmedId: undefined, expectedId: undefined };
  expect(loadedState(initialState, record, undefined)).toMatchObject({
    snapshot: older,
    storedId: "alt",
  });
  expect(loadedState({ ...initialState, snapshot: newer }, record, undefined)).not.toHaveProperty(
    "snapshot",
  );
  expect(loadedState(initialState, undefined, undefined)).not.toHaveProperty("snapshot");
});

test("Fehler führen zum passenden Zugriffs-Zustand", () => {
  expect(syncFailure({ name: "NotFoundError", message: "" }).access).toBe("gone");
  expect(syncFailure({ name: "NotAllowedError", message: "" }).access).toBe("locked");
  expect(syncFailure({ name: "QuotaExceededError", message: "" }).access).toBe("failed");
});

test("Eine abgebrochene Auswahl ändert nichts", () => {
  expect(pickFailure({ name: "AbortError", message: "" })).toEqual({});
});

test("Ein gerade gewählter Ordner wird nicht durch den gespeicherten ersetzt", () => {
  const chosen = { name: "Neu" } as FileSystemDirectoryHandle;
  const saved = { name: "Alt" } as FileSystemDirectoryHandle;
  expect(loadedState(initialState, undefined, saved).folder).toBe(saved);
  expect(loadedState({ ...initialState, folder: chosen }, undefined, saved).folder).toBe(chosen);
});
