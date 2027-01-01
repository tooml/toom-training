import { expect, test } from "vitest";
import { checkFolderExists, requireFolder } from "./folderFiles";

function folderFailingWith(name: string): FileSystemDirectoryHandle {
  const next = () => Promise.reject(new DOMException("Testfehler", name));
  return { keys: () => ({ next }) } as unknown as FileSystemDirectoryHandle;
}

test("Ein fehlender Ordner unterscheidet sich von einer fehlenden Datei", async () => {
  const check = checkFolderExists(folderFailingWith("NotFoundError"));
  await expect(check).rejects.toMatchObject({
    name: "Error",
    message: "Den Ordner gibt es nicht mehr",
  });
});

test("Andere Fehler beim Zugriff auf den Ordner bleiben erhalten", async () => {
  const check = checkFolderExists(folderFailingWith("NotAllowedError"));
  await expect(check).rejects.toMatchObject({ name: "NotAllowedError" });
});

test("Ohne Ordner geht kein Dateizugriff", () => {
  expect(() => requireFolder(undefined)).toThrow("Kein Ordner gewählt");
});
