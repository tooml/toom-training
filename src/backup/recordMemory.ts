import { closeDatabase, currentKey, openDatabase, readValue, writeValue } from "./database";
import type { SaveRecord } from "./backupState";

export async function rememberRecord(record: SaveRecord): Promise<void> {
  const database = await openDatabase();
  await writeValue(database, "records", currentKey, record);
  closeDatabase(database);
}

export async function recallRecord(): Promise<SaveRecord | undefined> {
  const database = await openDatabase();
  const record = await readValue(database, "records", currentKey);
  closeDatabase(database);
  return record as SaveRecord | undefined;
}
