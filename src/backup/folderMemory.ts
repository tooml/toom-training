import { closeDatabase, openDatabase, readFolder, writeFolder } from "./folderDatabase";

export async function rememberFolder(folder: FileSystemDirectoryHandle): Promise<void> {
  const database = await openDatabase();
  await writeFolder(database, folder);
  closeDatabase(database);
}

export async function recallFolder(): Promise<FileSystemDirectoryHandle | undefined> {
  const database = await openDatabase();
  const folder = await readFolder(database);
  closeDatabase(database);
  return folder;
}
