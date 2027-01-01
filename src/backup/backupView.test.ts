import { expect, test } from "vitest";
import { type BackupState, initialState } from "./backupState";
import { accessView, bannerView, entryView, questionView, visibleScreen } from "./backupView";
import type { Snapshot } from "./snapshot";

const folder = { name: "Testordner" } as FileSystemDirectoryHandle;
const snapshot: Snapshot = {
  format: 1,
  id: "a",
  revision: 1,
  savedAt: "2027-01-01T12:00:00.000Z",
  content: { testEntry: "Erfunden" },
};
const open: BackupState = { ...initialState, access: "granted", folder, snapshot };

test("Ohne Zugriff erscheint der Zugriffs-Bildschirm", () => {
  for (const access of ["none", "locked", "gone", "failed"] as const) {
    expect(visibleScreen({ ...open, access })).toBe("access");
  }
  expect(visibleScreen(initialState)).toBe("starting");
  expect(visibleScreen({ ...initialState, saveError: "Fehler" })).toBe("startFailed");
  expect(visibleScreen(open)).toBe("open");
});

test("Übersprungen oder ohne Unterstützung bleibt die App benutzbar", () => {
  expect(visibleScreen({ ...open, access: "locked", isSkipped: true })).toBe("open");
  expect(visibleScreen({ ...open, access: "unsupported" })).toBe("open");
});

test("Ein offener Widerspruch wird gefragt", () => {
  expect(visibleScreen({ ...open, question: { kind: "damaged" } })).toBe("question");
});

test("Der bekannte Ordner ist vorausgewählt", () => {
  expect(accessView({ ...open, access: "locked" })).toMatchObject({
    folderName: "Testordner",
    allowLabel: "Zugriff erlauben",
    isChoiceMain: false,
  });
  expect(accessView(initialState)).toMatchObject({ allowLabel: "", chooseLabel: "Ordner wählen" });
  expect(accessView({ ...open, access: "gone" }).allowLabel).toBe("");
});

test("Der Hinweis erscheint nur ohne Sicherung", () => {
  expect(bannerView(open)).toEqual({ warning: "", reopenLabel: "" });
  expect(bannerView({ ...open, isSkipped: true }).reopenLabel).toBe("Sicherung ausstehend");
  expect(bannerView({ ...open, access: "unsupported" }).warning).not.toBe("");
});

test("Der Testeintrag zeigt, wo er gespeichert ist", () => {
  expect(entryView(open).status).toBe("Wird gespeichert …");
  expect(entryView({ ...open, storedId: "a" }).status).toBe("In der App gespeichert.");
  expect(entryView({ ...open, storedId: "a", confirmedId: "a" }).status).toBe(
    "In der App und im Ordner gespeichert.",
  );
  expect(entryView({ ...open, saveError: "Voll" }).status).toContain("nicht gespeichert");
});

test("Bei zwei Ständen stehen beide zur Wahl", () => {
  const backup = { ...snapshot, id: "b", content: { testEntry: "" } };
  const view = questionView({ ...open, question: { kind: "newer", backup } });
  expect(view).toMatchObject({ isNewer: true, isDamaged: false });
  expect([view.own.entry, view.other.entry]).toEqual(["Erfunden", "Kein Eintrag"]);
});
