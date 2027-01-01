import { initialState } from "./backupState";
import { type Backup, createBackupStore } from "./backupStore";
import { createQueue, createTimer } from "./flow";

export function createBackup(): Backup {
  const saveInOrder = createQueue();
  const syncInOrder = createQueue();
  const syncLater = createTimer();
  const retryLater = createTimer();
  return createBackupStore(initialState, { saveInOrder, syncInOrder, syncLater, retryLater });
}
