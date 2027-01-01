import type { RemoteFile } from "./githubReplies";
import type { Snapshot } from "./snapshot";

export type SyncStep = "nothing" | "restore" | "write" | "askOther" | "askDamaged" | "refuse";

export type SyncBasis = {
  readonly snapshot: Snapshot | undefined;
  readonly archive: readonly Snapshot[];
  readonly uploadedId: string | undefined;
  readonly attemptedId: string | undefined;
  readonly mayOverwriteDamaged: boolean;
};

/** Ersetzt wird bei GitHub nur, was die App kennt. Bei allem anderen wird gefragt. */
export function decideSync(own: SyncBasis, remote: RemoteFile): SyncStep {
  if (remote.condition === "tooNew") return "refuse";
  if (remote.condition === "damaged") return own.mayOverwriteDamaged ? "write" : "askDamaged";
  const other = remote.snapshot;
  if (!other) return own.snapshot ? "write" : "nothing";
  if (!own.snapshot) return "restore";
  const isKnown = other.id === own.uploadedId || other.id === own.attemptedId;
  if (isKnown && own.archive.length > 0) return "write";
  if (other.id === own.snapshot.id) return "restore";
  if (JSON.stringify(other.content) === JSON.stringify(own.snapshot.content)) return "restore";
  return isKnown ? "write" : "askOther";
}
