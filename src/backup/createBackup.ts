import { initialState } from "./backupState";
import { type Backup, createBackupStore } from "./backupStore";
import { createQueue } from "./flow";

export function createBackup(): Backup {
  const saveInOrder = createQueue();
  const syncInOrder = createQueue();
  return createBackupStore(initialState, saveInOrder, syncInOrder);
}
