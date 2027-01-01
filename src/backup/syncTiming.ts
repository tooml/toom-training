import type { BackupState } from "./backupState";

/** Wartet das Ende der Eingabe ab, damit nicht jeder Buchstabe einen eigenen Stand erzeugt. */
export const uploadDelay = 4_000;

/** Ohne Verbindung gibt es nichts zu tun. */
export function connectionStep(state: BackupState): "sync" | "nothing" {
  return state.connection ? "sync" : "nothing";
}

/** Beim Verlassen zählt jede Sekunde, aber nur, wenn etwas aussteht. */
export function leaveStep(state: BackupState): "sync" | "nothing" {
  const isPending = state.snapshot?.id !== state.uploadedId || state.archive.length > 0;
  return state.connection && isPending ? "sync" : "nothing";
}

/** Nur Vorübergehendes wird von selbst wiederholt. */
export function retryStep(state: BackupState, isTemporary: boolean): "retry" | "nothing" {
  return state.connection && isTemporary ? "retry" : "nothing";
}

/** Erst nach einer Minute, dann immer seltener, höchstens alle 30 Minuten. */
export function retryDelay(state: BackupState): number {
  return Math.min(30, 2 ** Math.max(0, state.failedTries - 1)) * 60_000;
}
