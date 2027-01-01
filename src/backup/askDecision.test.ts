import { expect, test } from "vitest";
import { decideAsking } from "./askDecision";
import { type BackupState, initialState } from "./backupState";
import { nextSnapshot } from "./snapshot";

const snapshot = nextSnapshot(undefined, { testEntry: "Erfunden" }, { id: "a", savedAt: "" });
const saved: BackupState = { ...initialState, access: "locked", snapshot, confirmedId: "a" };
const pending: BackupState = { ...saved, confirmedId: "alt" };

test("Nur nachschauen löst keine Frage aus", () => {
  expect(decideAsking(saved, "tap", true)).toBe("wait");
});

test("Vor einer Änderung wird gefragt", () => {
  expect(decideAsking(saved, "change", true)).toBe("ask");
});

test("Steht etwas aus, genügt irgendein Tipp", () => {
  expect(decideAsking(pending, "tap", true)).toBe("ask");
});

test("Ohne frischen Fingertipp wartet die App", () => {
  expect(decideAsking(pending, "change", false)).toBe("wait");
});

test("Nach einer Ablehnung, während der Frage und mit Zugriff wird nicht gefragt", () => {
  expect(decideAsking({ ...pending, isDeclined: true }, "change", true)).toBe("wait");
  expect(decideAsking({ ...pending, isAsking: true }, "change", true)).toBe("wait");
  expect(decideAsking({ ...pending, isSkipped: true }, "change", true)).toBe("wait");
  expect(decideAsking({ ...pending, access: "granted" }, "change", true)).toBe("wait");
});
