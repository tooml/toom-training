import { expect, test } from "vitest";
import { readTextFile, requireFolder } from "./folderFiles";

function folderFailingWith(name: string): FileSystemDirectoryHandle {
  const getFileHandle = () => Promise.reject(new DOMException("Testfehler", name));
  return { getFileHandle } as unknown as FileSystemDirectoryHandle;
}

test("Eine fehlende Datei liefert nichts", async () => {
  expect(await readTextFile(folderFailingWith("NotFoundError"), "test.json")).toBeUndefined();
});

test("Andere Lesefehler bleiben Fehler", async () => {
  const reading = readTextFile(folderFailingWith("NotAllowedError"), "test.json");
  await expect(reading).rejects.toMatchObject({ name: "NotAllowedError" });
});

test("Ohne Ordner geht kein Dateizugriff", () => {
  expect(() => requireFolder(undefined)).toThrow("Kein Ordner gewählt");
});
