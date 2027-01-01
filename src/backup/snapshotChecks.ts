import type { Snapshot, Stamp } from "./snapshot";

export function requireSnapshot(snapshot: Snapshot | undefined): Snapshot {
  if (!snapshot) {
    throw new Error("Es gibt keinen gespeicherten Stand");
  }
  return snapshot;
}

/** Eine leere App beginnt mit einem leeren Stand, damit der Ordner eine erste Sicherung bekommt. */
export function ensureSnapshot(snapshot: Snapshot | undefined, stamp: Stamp): Snapshot {
  return snapshot ?? { format: 1, ...stamp, revision: 1, content: { testEntry: "" } };
}
