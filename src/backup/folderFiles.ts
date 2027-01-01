export function requireFolder(
  folder: FileSystemDirectoryHandle | undefined,
): FileSystemDirectoryHandle {
  if (!folder) {
    throw new Error("Kein Ordner gewählt");
  }
  return folder;
}

/** Scheitert, wenn es den Ordner nicht mehr gibt. Sonst sähe er aus wie ein leerer Ordner. */
export async function checkFolderExists(folder: FileSystemDirectoryHandle): Promise<void> {
  await folder.keys().next();
}

export async function writeTextFile(
  folder: FileSystemDirectoryHandle,
  name: string,
  text: string,
): Promise<void> {
  const file = await folder.getFileHandle(name, { create: true });
  const stream = await file.createWritable();
  await stream.write(text);
  await stream.close();
}

/** Liefert nichts, wenn die Datei fehlt. */
export async function readTextFile(
  folder: FileSystemDirectoryHandle,
  name: string,
): Promise<string | undefined> {
  try {
    const handle = await folder.getFileHandle(name);
    const file = await handle.getFile();
    return await file.text();
  } catch (error) {
    if (error instanceof Error && error.name === "NotFoundError") return undefined;
    throw error;
  }
}
