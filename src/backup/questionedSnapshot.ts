import type { BackupState } from "./backupState";
import type { Snapshot } from "./snapshot";

export function questionedSnapshot(state: BackupState): Snapshot {
  if (state.question?.kind !== "other") {
    throw new Error("Es gibt keinen anderen Stand zur Auswahl");
  }
  return state.question.backup;
}
