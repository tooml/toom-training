import type { Snapshot } from "./snapshot";

export const firstFileName = "toom-training-sicherung-1.json";
export const secondFileName = "toom-training-sicherung-2.json";

export type BackupFile = {
  readonly name: string;
  readonly condition: "missing" | "damaged" | "valid";
  readonly snapshot: Snapshot | undefined;
};

/** Eine leere Datei enthält nichts Schützenswertes und gilt deshalb als fehlend. */
export function parseBackup(name: string, text: string | undefined): BackupFile {
  if (!text?.trim()) return { name, condition: "missing", snapshot: undefined };
  try {
    const value = JSON.parse(text) as Snapshot | null;
    const isValid =
      value?.format === 1 &&
      typeof value.id === "string" &&
      Number.isInteger(value.revision) &&
      typeof value.savedAt === "string" &&
      typeof value.content?.testEntry === "string";
    return isValid
      ? { name, condition: "valid", snapshot: value }
      : { name, condition: "damaged", snapshot: undefined };
  } catch {
    return { name, condition: "damaged", snapshot: undefined };
  }
}

export function newestBackup(files: readonly BackupFile[]): Snapshot | undefined {
  return files
    .flatMap((file) => (file.snapshot ? [file.snapshot] : []))
    .sort((a, b) => b.revision - a.revision)[0];
}

/** Der neueste heile Stand wird nie überschrieben, sondern immer die andere Datei. */
export function nextFileName(files: readonly BackupFile[], newest: Snapshot | undefined): string {
  const target = files.find((file) => !newest || file.snapshot?.id !== newest.id);
  if (!target) {
    throw new Error("Keine freie Sicherungsdatei");
  }
  return target.name;
}

export function requireWritten(file: BackupFile, expected: Snapshot): void {
  if (file.snapshot?.id !== expected.id) {
    throw new Error("Die geschriebene Sicherung ist unvollständig");
  }
}
