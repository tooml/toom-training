import { expect, test } from "vitest";
import { emptyContent } from "../shared";
import { type BackupState, initialState } from "./backupState";
import { bannerText, questionView, saveStatusText, sectionView, visibleScreen } from "./backupView";
import type { Snapshot } from "./snapshot";

const snapshot: Snapshot = {
  format: 3,
  id: "a",
  revision: 1,
  savedAt: "2027-01-01T12:00:00.000Z",
  content: { ...emptyContent, exercises: [{ id: "a", name: "Erfunden", kind: "check" }] },
};
const open: BackupState = {
  ...initialState,
  isLoaded: true,
  connection: { repo: "konto/name", token: "github_pat_ERFUNDEN" },
  checkedAt: "2027-01-01T12:00:00.000Z",
  snapshot,
};

test("Die App ist benutzbar, sobald ihre Daten geladen sind", () => {
  expect(visibleScreen(initialState)).toBe("starting");
  expect(visibleScreen({ ...initialState, saveError: "Fehler" })).toBe("startFailed");
  expect(visibleScreen({ ...open, connection: undefined })).toBe("open");
  expect(visibleScreen({ ...open, problem: "token" })).toBe("open");
});

test("Ein offener Widerspruch wird gefragt, lässt sich aber verschieben", () => {
  const asking: BackupState = { ...open, question: { kind: "damaged" } };
  expect(visibleScreen(asking)).toBe("question");
  expect(visibleScreen({ ...asking, isPostponed: true })).toBe("open");
  expect(bannerText({ ...asking, isPostponed: true })).toBe("Sicherung ausstehend");
  expect(sectionView(asking, "").canAnswer).toBe(true);
});

test("Der Hinweis erscheint nicht bei kurzen Ausfällen", () => {
  expect(bannerText({ ...open, connection: undefined })).toBe("Keine Sicherung eingerichtet");
  expect(bannerText(open)).toBe("");
  const today = { ...open, problem: "offline", pendingSince: "2026-12-31T13:00:00.000Z" } as const;
  expect(bannerText(today)).toBe("");
  expect(bannerText({ ...today, pendingSince: "2026-12-31T11:00:00.000Z" })).toBe(
    "Sicherung ausstehend",
  );
  for (const problem of ["token", "public", "tooNew", "notFound"] as const) {
    expect(bannerText({ ...open, problem })).toBe("Sicherung ausstehend");
  }
});

test("Nach einem neuen Token wird nur gefragt, wenn er helfen kann", () => {
  expect(sectionView({ ...open, connection: undefined }, "").needsInput).toBe(true);
  expect(sectionView({ ...open, problem: "token" }, "").needsInput).toBe(true);
  expect(sectionView({ ...open, problem: "offline" }, "").needsInput).toBe(false);
  expect(sectionView(open, "")).toMatchObject({ needsInput: false, canRetry: false });
});

test("Der Token steht in keinem angezeigten Wert", () => {
  const values = [sectionView(open, saveStatusText(open)), questionView(open), bannerText(open)];
  expect(JSON.stringify(values)).not.toContain("github_pat_ERFUNDEN");
});

test("Unter Mehr steht, wo der Stand gespeichert ist", () => {
  expect(saveStatusText(open)).toBe("Wird gespeichert …");
  expect(saveStatusText({ ...open, storedId: "a" })).toBe("In der App gespeichert.");
  expect(saveStatusText({ ...open, storedId: "a", uploadedId: "a" })).toBe(
    "In der App und bei GitHub gespeichert.",
  );
  expect(saveStatusText({ ...open, saveError: "Voll" })).toContain("nicht gespeichert");
});

test("Bei zwei Ständen stehen beide zur Wahl", () => {
  const backup = { ...snapshot, id: "b", content: emptyContent };
  const view = questionView({ ...open, question: { kind: "other", backup } });
  expect(view).toMatchObject({ isOther: true, isDamaged: false });
  expect([view.own.entry, view.other.entry]).toEqual([
    "0 Pläne, 0 Templates, 1 Übung",
    "0 Pläne, 0 Templates, 0 Übungen",
  ]);
});
