import {
  type BackupFile,
  firstFileName,
  newestBackup,
  nextFileName,
  parseBackup,
  requireWritten,
  secondFileName,
} from "./backupFiles";
import { syncedState, syncFailure, writtenState } from "./backupState";
import type { Backup } from "./backupStore";
import { dispatch, guard } from "./flow";
import { checkFolderExists, readTextFile, requireFolder, writeTextFile } from "./folderFiles";
import { findAccess } from "./folderPermission";
import { saveInApp } from "./saving";
import { createStamp, serializeSnapshot, type Snapshot } from "./snapshot";
import { ensureSnapshot, requireSnapshot } from "./snapshotChecks";
import { decideSync } from "./syncDecision";

/** Gleicht App und Ordner ab. Alle Wege führen hier durch: Start, Rückkehr und jede Änderung. */
export function syncWithFolder(backup: Backup): Promise<void> {
  return backup.syncInOrder(() =>
    guard(
      () => syncOnce(backup),
      (failure) => backup.update(syncFailure(failure)),
    ),
  );
}

async function syncOnce(backup: Backup): Promise<void> {
  const folder = backup.current().folder;
  const access = await findAccess(folder);
  await dispatch(access, {
    unsupported: () => backup.update({ access: "unsupported" }),
    none: () => backup.update({ access: "none" }),
    locked: () => backup.update({ access: "locked" }),
    granted: () => compareWithFolder(backup, requireFolder(folder)),
  });
}

async function compareWithFolder(
  backup: Backup,
  folder: FileSystemDirectoryHandle,
): Promise<void> {
  const files = await readBackups(folder);
  const newest = newestBackup(files);
  const step = decideSync(backup.current(), files, newest);
  await dispatch(step, {
    restore: () => restoreBackup(backup, requireSnapshot(newest)),
    write: () => writeBackup(backup, folder, nextFileName(files, newest)),
    askNewer: () =>
      backup.update({
        access: "granted",
        question: { kind: "newer", backup: requireSnapshot(newest) },
      }),
    askDamaged: () => backup.update({ access: "granted", question: { kind: "damaged" } }),
  });
}

async function restoreBackup(backup: Backup, newest: Snapshot): Promise<void> {
  backup.update(syncedState(newest));
  await saveInApp(backup);
}

async function writeBackup(
  backup: Backup,
  folder: FileSystemDirectoryHandle,
  name: string,
): Promise<void> {
  const stamp = createStamp();
  const snapshot = ensureSnapshot(backup.current().snapshot, stamp);
  const text = serializeSnapshot(snapshot);
  backup.update({ snapshot, expectedId: snapshot.id });
  await saveInApp(backup);
  await writeTextFile(folder, name, text);
  const written = await readBackup(folder, name);
  requireWritten(written, snapshot);
  backup.update(writtenState(snapshot));
  await saveInApp(backup);
}

async function readBackups(folder: FileSystemDirectoryHandle): Promise<readonly BackupFile[]> {
  await checkFolderExists(folder);
  const first = await readBackup(folder, firstFileName);
  const second = await readBackup(folder, secondFileName);
  return [first, second];
}

async function readBackup(folder: FileSystemDirectoryHandle, name: string): Promise<BackupFile> {
  const text = await readTextFile(folder, name);
  return parseBackup(name, text);
}
