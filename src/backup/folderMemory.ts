import { closeDatabase, currentKey, openDatabase, readValue, writeValue } from "./database";

export async function rememberFolder(folder: FileSystemDirectoryHandle): Promise<void> {
  const database = await openDatabase();
  await writeValue(database, "folders", currentKey, folder);
  closeDatabase(database);
}

export async function recallFolder(): Promise<FileSystemDirectoryHandle | undefined> {
  const database = await openDatabase();
  const folder = await readValue(database, "folders", currentKey);
  closeDatabase(database);
  return folder as FileSystemDirectoryHandle | undefined;
}
