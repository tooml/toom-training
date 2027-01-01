import { emptyContent } from "../shared";
import type { SaveRecord } from "./backupState";
import type { Snapshot } from "./snapshot";

/**
 * Liest einen gespeicherten Stand, auch in der Form früherer Versionen. Format 1 enthielt nur den
 * Testeintrag und wird zu einem leeren Stand. Was sich nicht lesen lässt, ergibt nichts.
 */
export function readSnapshot(value: unknown): Snapshot | undefined {
  const saved = value as
    | { format?: unknown; id?: unknown; revision?: unknown; savedAt?: unknown; content?: unknown }
    | null
    | undefined;
  const isStamped =
    typeof saved?.id === "string" &&
    Number.isInteger(saved.revision) &&
    typeof saved.savedAt === "string";
  if (!isStamped) return undefined;
  const content = saved.content as
    | { testEntry?: unknown; templates?: unknown; exercises?: unknown }
    | null
    | undefined;
  if (saved.format === 1 && typeof content?.testEntry === "string") {
    return { ...saved, format: 2, content: emptyContent } as Snapshot;
  }
  const isReadable = [content?.templates, content?.exercises].every(
    (list) => Array.isArray(list) && list.every((entry) => typeof entry?.id === "string"),
  );
  return saved.format === 2 && isReadable ? (saved as Snapshot) : undefined;
}

/** Der eigene Stand zuerst, danach die abgelösten. */
export function listSavedSnapshots(record: Partial<SaveRecord> | undefined): readonly unknown[] {
  return record?.snapshot ? [record.snapshot, ...(record.archive ?? [])] : [];
}

/** Unlesbares gilt nicht als leer. Sonst würde die App die eigenen Daten überschreiben. */
export function replaceSnapshots(
  record: Partial<SaveRecord> | undefined,
  snapshots: readonly (Snapshot | undefined)[],
): Partial<SaveRecord> | undefined {
  const readable = snapshots.filter((snapshot) => snapshot !== undefined);
  if (readable.length < snapshots.length) {
    throw new Error("Diese App-Version kann die gespeicherten Daten nicht lesen");
  }
  const [snapshot, ...archive] = readable;
  return snapshot ? { ...record, snapshot, archive } : record;
}
