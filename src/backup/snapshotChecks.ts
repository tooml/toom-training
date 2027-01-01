import { emptyContent } from "../shared";
import type { Snapshot, Stamp } from "./snapshot";

export function requireSnapshot(snapshot: Snapshot | undefined): Snapshot {
  if (!snapshot) {
    throw new Error("Es gibt keinen gespeicherten Stand");
  }
  return snapshot;
}

/** Hat die App noch nichts, beginnt sie mit einem leeren Stand. */
export function ensureSnapshot(snapshot: Snapshot | undefined, stamp: Stamp): Snapshot {
  return snapshot ?? { format: 2, ...stamp, revision: 1, content: emptyContent };
}
