import { expect, test } from "vitest";
import type { FolderTestState } from "./folderTestState";
import { folderView } from "./folderView";
import { noNotice } from "./notice";

const empty: FolderTestState = {
  isSupported: true,
  isChecked: true,
  folder: undefined,
  permission: "prompt",
  notice: noNotice,
};
const folder = { name: "Testordner" } as FileSystemDirectoryHandle;

test("Ohne Unterstützung gibt es keine Knöpfe", () => {
  const view = folderView({ ...empty, isSupported: false });
  expect(view).toMatchObject({ isUnsupported: true, needsPermission: false, canUseFile: false, chooseLabel: "" });
});

test("Vor der Suche nach dem gemerkten Ordner erscheint noch kein Knopf", () => {
  expect(folderView({ ...empty, isChecked: false }).chooseLabel).toBe("");
});

test("Ohne Ordner lässt sich nur einer wählen", () => {
  const view = folderView(empty);
  expect(view).toMatchObject({ folderName: "", needsPermission: false, chooseLabel: "Ordner wählen" });
});

test("Mit erlaubtem Ordner stehen Name und Wechsel bereit", () => {
  const view = folderView({ ...empty, folder, permission: "granted" });
  expect(view).toMatchObject({
    folderName: "Testordner",
    permissionText: "Zugriff ist erlaubt",
    needsPermission: false,
    canUseFile: true,
    chooseLabel: "Anderen Ordner wählen",
  });
});

test("Ohne gültige Erlaubnis lässt sie sich erneut erfragen", () => {
  for (const permission of ["prompt", "denied"] as const) {
    const view = folderView({ ...empty, folder, permission });
    expect(view).toMatchObject({ needsPermission: true, canUseFile: false });
  }
});
