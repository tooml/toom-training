import { recordOf, saveFailure, storedState } from "./backupState";
import type { Backup } from "./backupStore";
import { guard } from "./flow";
import { rememberRecord } from "./recordMemory";

export function saveInApp(backup: Backup): Promise<void> {
  return backup.saveInOrder(() =>
    guard(
      () => saveRecord(backup),
      (failure) => backup.update(saveFailure(failure)),
    ),
  );
}

async function saveRecord(backup: Backup): Promise<void> {
  const record = recordOf(backup.current());
  await rememberRecord(record);
  backup.update(storedState(record));
}
