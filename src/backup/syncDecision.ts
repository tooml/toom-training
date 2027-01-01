import type { BackupFile } from "./backupFiles";
import type { Snapshot } from "./snapshot";

export type SyncStep = "restore" | "write" | "askNewer" | "askDamaged";

export type SyncBasis = {
  readonly snapshot: Snapshot | undefined;
  readonly confirmedId: string | undefined;
  readonly expectedId: string | undefined;
  readonly mayOverwriteDamaged: boolean;
};

/** Überschrieben wird im Ordner nur, was die App kennt. Bei allem anderen wird gefragt. */
export function decideSync(
  own: SyncBasis,
  files: readonly BackupFile[],
  newest: Snapshot | undefined,
): SyncStep {
  if (!newest) {
    const hasDamage = files.some((file) => file.condition === "damaged");
    return hasDamage && !own.mayOverwriteDamaged ? "askDamaged" : "write";
  }
  if (!own.snapshot || own.snapshot.id === newest.id) return "restore";
  if (JSON.stringify(own.snapshot.content) === JSON.stringify(newest.content)) return "restore";
  return newest.id === own.confirmedId || newest.id === own.expectedId ? "write" : "askNewer";
}
