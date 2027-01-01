import { expect, test } from "vitest";
import { emptyContent } from "../shared";
import { type BackupState, initialState } from "./backupState";
import { nextSnapshot } from "./snapshot";
import { connectionStep, leaveStep, retryDelay, retryStep } from "./syncTiming";

const connection = { repo: "konto/name", token: "github_pat_ERFUNDEN" };
const stamp = { id: "a", savedAt: "2027-01-01T12:00:00.000Z" };
const snapshot = nextSnapshot(undefined, emptyContent, stamp);
const pending: BackupState = { ...initialState, connection, snapshot };

test("Ohne Verbindung wird nichts gesendet", () => {
  const off = { ...pending, connection: undefined };
  expect([connectionStep(off), leaveStep(off), retryStep(off, true)]).toEqual([
    "nothing",
    "nothing",
    "nothing",
  ]);
});

test("Beim Verlassen wird nur Ausstehendes gesichert", () => {
  expect(leaveStep(pending)).toBe("sync");
  expect(leaveStep({ ...pending, uploadedId: "a" })).toBe("nothing");
  expect(leaveStep({ ...pending, uploadedId: "a", archive: [snapshot] })).toBe("sync");
});

test("Wiederholt wird nur Vorübergehendes und immer seltener", () => {
  expect(retryStep(pending, false)).toBe("nothing");
  const minutes = [1, 2, 3, 9].map((failedTries) => retryDelay({ ...pending, failedTries }) / 60_000);
  expect(minutes).toEqual([1, 2, 4, 30]);
});
