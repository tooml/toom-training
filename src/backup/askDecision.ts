import type { BackupState } from "./backupState";

/** "change": Gleich wird etwas geändert. "tap": Irgendein Tipp in der App. */
export type AskOccasion = "change" | "tap";

/** Gefragt wird nur, wenn etwas zu sichern ist und Chrome die Frage gerade zulässt. */
export function decideAsking(
  state: BackupState,
  occasion: AskOccasion,
  hasUserActivation: boolean,
): "ask" | "wait" {
  const canAsk =
    state.access === "locked" && !state.isSkipped && !state.isAsking && !state.isDeclined;
  const hasPending = state.snapshot !== undefined && state.snapshot.id !== state.confirmedId;
  const isNeeded = occasion === "change" || hasPending;
  return canAsk && isNeeded && hasUserActivation ? "ask" : "wait";
}
