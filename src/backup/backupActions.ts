import { type AskOccasion, decideAsking } from "./askDecision";
import {
  chosenFolderState,
  loadedState,
  permissionFailure,
  pickFailure,
  refusedState,
  saveFailure,
  syncedState,
} from "./backupState";
import type { Backup } from "./backupStore";
import { protectFromEviction } from "./database";
import { dispatch, guard } from "./flow";
import { requireFolder } from "./folderFiles";
import { recallFolder, rememberFolder } from "./folderMemory";
import { hasUserActivation, requestAccess } from "./folderPermission";
import { pickFolder } from "./folderPicker";
import { recallRecord } from "./recordMemory";
import { saveInApp } from "./saving";
import { createStamp, nextSnapshot, type Snapshot, supersede } from "./snapshot";
import { requireSnapshot } from "./snapshotChecks";
import { syncWithFolder } from "./syncing";

/** Beim Start und bei jeder Rückkehr. Ohne geladene Daten geht es nicht weiter. */
export async function openBackup(backup: Backup): Promise<void> {
  await guard(
    () => loadAndSync(backup),
    (failure) => backup.update(saveFailure(failure)),
  );
  await guard(protectFromEviction, () => undefined);
}

export async function changeEntry(backup: Backup, testEntry: string): Promise<void> {
  const stamp = createStamp();
  const snapshot = nextSnapshot(backup.current().snapshot, { testEntry }, stamp);
  backup.update({ snapshot });
  // Beides beginnt sofort: Chrome nimmt die Frage nur kurz nach dem Fingertipp an.
  const saving = saveInApp(backup);
  const asking = askIfNeeded(backup, "change");
  await saving;
  await asking;
  await syncWithFolder(backup);
}

export async function askIfNeeded(backup: Backup, occasion: AskOccasion): Promise<void> {
  const isActive = hasUserActivation();
  const step = decideAsking(backup.current(), occasion, isActive);
  await dispatch(step, {
    ask: () => allowAccess(backup),
    wait: () => undefined,
  });
}

export function chooseFolder(backup: Backup): Promise<void> {
  return guard(
    () => pickAndSync(backup),
    (failure) => backup.update(pickFailure(failure)),
  );
}

export function allowAccess(backup: Backup): Promise<void> {
  return guard(
    () => requestAndSync(backup),
    (failure) => backup.update(permissionFailure(failure)),
  );
}

export function skipBackup(backup: Backup): void {
  backup.update({ isSkipped: true });
}

export async function reopenBackup(backup: Backup): Promise<void> {
  backup.update({ isSkipped: false });
  await syncWithFolder(backup);
}

export async function keepAppSnapshot(backup: Backup, other: Snapshot): Promise<void> {
  const stamp = createStamp();
  const own = requireSnapshot(backup.current().snapshot);
  const snapshot = supersede(own, other, stamp);
  backup.update({ snapshot, expectedId: other.id });
  await saveInApp(backup);
  await syncWithFolder(backup);
}

export async function takeFolderSnapshot(backup: Backup, other: Snapshot): Promise<void> {
  backup.update(syncedState(other));
  await saveInApp(backup);
  await syncWithFolder(backup);
}

export async function overwriteDamaged(backup: Backup): Promise<void> {
  backup.update({ mayOverwriteDamaged: true });
  await syncWithFolder(backup);
}

async function loadAndSync(backup: Backup): Promise<void> {
  const record = await recallRecord();
  const folder = await recallFolder();
  const patch = loadedState(backup.current(), record, folder);
  backup.update(patch);
  await syncWithFolder(backup);
}

async function pickAndSync(backup: Backup): Promise<void> {
  const folder = await pickFolder();
  await rememberFolder(folder);
  backup.update(chosenFolderState(folder));
  await syncWithFolder(backup);
}

async function requestAndSync(backup: Backup): Promise<void> {
  const folder = requireFolder(backup.current().folder);
  backup.update({ isAsking: true });
  const access = await requestAccess(folder);
  await dispatch(access, {
    granted: () => syncWithFolder(backup),
    locked: () => backup.update(refusedState()),
    none: () => backup.update(refusedState()),
    unsupported: () => backup.update(refusedState()),
  });
  backup.update({ isAsking: false });
}
