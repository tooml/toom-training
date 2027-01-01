import type { AppContent } from "../shared";
import {
  changedState,
  keptState,
  loadedState,
  saveFailure,
  takenState,
} from "./backupState";
import type { Backup } from "./backupStore";
import { recallConnection } from "./connectionMemory";
import { protectFromEviction } from "./database";
import { guard } from "./flow";
import { recallRecord } from "./recordMemory";
import { saveInApp } from "./saving";
import { createStamp, nextSnapshot, type Snapshot, supersede } from "./snapshot";
import { ensureSnapshot, requireSnapshot } from "./snapshotChecks";
import { listSavedSnapshots, readSnapshot, replaceSnapshots } from "./snapshotReading";
import { syncSoon, syncWithGithub } from "./syncing";

/** Beim Start und bei jeder Rückkehr. Ohne geladene Daten geht es nicht weiter. */
export async function openBackup(backup: Backup): Promise<void> {
  await guard(
    () => loadAndSync(backup),
    (failure) => backup.update(saveFailure(failure)),
  );
  await guard(protectFromEviction, () => undefined);
}

export async function changeContent(backup: Backup, content: AppContent): Promise<void> {
  const state = backup.current();
  const snapshot = nextSnapshot(state.snapshot, content, createStamp());
  backup.update(changedState(state, snapshot));
  syncSoon(backup);
  await saveInApp(backup);
}

export function postponeQuestion(backup: Backup): void {
  backup.update({ isPostponed: true });
}

export function reopenQuestion(backup: Backup): void {
  backup.update({ isPostponed: false });
}

export async function keepAppSnapshot(backup: Backup, other: Snapshot): Promise<void> {
  const stamp = createStamp();
  const state = backup.current();
  const own = requireSnapshot(state.snapshot);
  const kept = supersede(own, other, stamp);
  backup.update(keptState(state, kept, other, stamp));
  await saveInApp(backup);
  await syncWithGithub(backup);
}

export async function takeGithubSnapshot(backup: Backup, other: Snapshot): Promise<void> {
  const stamp = createStamp();
  const state = backup.current();
  const own = requireSnapshot(state.snapshot);
  const taken = supersede(other, own, stamp);
  backup.update(takenState(state, taken, other, stamp));
  await saveInApp(backup);
  await syncWithGithub(backup);
}

export async function overwriteDamaged(backup: Backup): Promise<void> {
  const snapshot = ensureSnapshot(backup.current().snapshot, createStamp());
  backup.update({ snapshot, mayOverwriteDamaged: true, question: undefined });
  await syncWithGithub(backup);
}

async function loadAndSync(backup: Backup): Promise<void> {
  const saved = await recallRecord();
  const snapshots = listSavedSnapshots(saved).map(readSnapshot);
  const record = replaceSnapshots(saved, snapshots);
  const connection = await recallConnection();
  backup.update(loadedState(backup.current(), record, connection, createStamp()));
  await syncWithGithub(backup);
}
