import type { Snapshot } from "./snapshot";

/** Abgelöste Stände zuerst, damit der gültige im Repo der letzte ist. */
export function listUploads(
  archive: readonly Snapshot[],
  snapshot: Snapshot,
): readonly Snapshot[] {
  return [...archive, snapshot];
}
