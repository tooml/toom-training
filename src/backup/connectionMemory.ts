import type { Connection } from "./connection";
import {
  closeDatabase,
  currentKey,
  deleteValue,
  openDatabase,
  readValue,
  writeValue,
} from "./database";

export async function rememberConnection(connection: Connection): Promise<void> {
  const database = await openDatabase();
  await writeValue(database, "connections", currentKey, connection);
  closeDatabase(database);
}

export async function recallConnection(): Promise<Connection | undefined> {
  const database = await openDatabase();
  const connection = await readValue(database, "connections", currentKey);
  closeDatabase(database);
  return connection as Connection | undefined;
}

export async function forgetConnection(): Promise<void> {
  const database = await openDatabase();
  await deleteValue(database, "connections", currentKey);
  closeDatabase(database);
}
