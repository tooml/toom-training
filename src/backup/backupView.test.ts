import { expect, test } from "vitest";
import { type BackupState, initialState } from "./backupState";
import { bannerText, entryView, questionView, sectionView, visibleScreen } from "./backupView";
import type { Snapshot } from "./snapshot";

const snapshot: Snapshot = {
  format: 1,
  id: "a",
  revision: 1,
  savedAt: "2027-01-01T12:00:00.000Z",
  content: { testEntry: "Erfunden" },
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
  expect(sectionView(asking).canAnswer).toBe(true);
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
  expect(sectionView({ ...open, connection: undefined }).needsInput).toBe(true);
  expect(sectionView({ ...open, problem: "token" }).needsInput).toBe(true);
  expect(sectionView({ ...open, problem: "offline" }).needsInput).toBe(false);
  expect(sectionView(open)).toMatchObject({ needsInput: false, canRetry: false });
});

test("Der Token steht in keinem angezeigten Wert", () => {
  const values = [sectionView(open), entryView(open), questionView(open), bannerText(open)];
  expect(JSON.stringify(values)).not.toContain("github_pat_ERFUNDEN");
});

test("Der Testeintrag zeigt, wo er gespeichert ist", () => {
  expect(entryView(open).status).toBe("Wird gespeichert …");
  expect(entryView({ ...open, storedId: "a" }).status).toBe("In der App gespeichert.");
  expect(entryView({ ...open, storedId: "a", uploadedId: "a" }).status).toBe(
    "In der App und bei GitHub gespeichert.",
  );
  expect(entryView({ ...open, saveError: "Voll" }).status).toContain("nicht gespeichert");
});

test("Bei zwei Ständen stehen beide zur Wahl", () => {
  const backup = { ...snapshot, id: "b", content: { testEntry: "" } };
  const view = questionView({ ...open, question: { kind: "other", backup } });
  expect(view).toMatchObject({ isOther: true, isDamaged: false });
  expect([view.own.entry, view.other.entry]).toEqual(["Erfunden", "Kein Eintrag"]);
});
