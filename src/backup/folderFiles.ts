export function requireFolder(
  folder: FileSystemDirectoryHandle | undefined,
): FileSystemDirectoryHandle {
  if (!folder) {
    throw new Error("Kein Ordner gewählt");
  }
  return folder;
}

/** Ein fehlender Ordner bekommt einen eigenen Fehler, sonst sähe er aus wie eine fehlende Datei. */
export async function checkFolderExists(folder: FileSystemDirectoryHandle): Promise<void> {
  try {
    await folder.keys().next();
  } catch (error) {
    if (error instanceof Error && error.name === "NotFoundError") {
      throw new Error("Den Ordner gibt es nicht mehr", { cause: error });
    }
    throw error;
  }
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

export async function readTextFile(
  folder: FileSystemDirectoryHandle,
  name: string,
): Promise<string> {
  const handle = await folder.getFileHandle(name);
  const file = await handle.getFile();
  return file.text();
}
