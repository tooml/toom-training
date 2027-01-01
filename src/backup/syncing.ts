import {
  askingState,
  reachedState,
  syncedState,
  syncFailure,
  uploadedState,
  uploadingState,
} from "./backupState";
import type { Backup } from "./backupStore";
import { type Connection, requireConnection } from "./connection";
import { dispatch, type Failure, guard, inOrder } from "./flow";
import { callGithub } from "./github";
import {
  acceptMissing,
  privacyProblem,
  readRemoteFile,
  type RemoteFile,
  replyProblem,
  uploadedSha,
} from "./githubReplies";
import { readRequest, repoRequest, uploadRequest } from "./githubRequests";
import { isTemporary, problemOf, requireNoProblem } from "./problems";
import { saveInApp } from "./saving";
import { createStamp, serializeSnapshot, type Snapshot } from "./snapshot";
import { ensureSnapshot, requireSnapshot } from "./snapshotChecks";
import { decideSync } from "./syncDecision";
import { connectionStep, leaveStep, retryDelay, retryStep, uploadDelay } from "./syncTiming";
import { listUploads } from "./uploads";

/** Gleicht App und GitHub ab. Alle Wege führen hier durch: Start, Rückkehr und jede Änderung. */
export function syncWithGithub(backup: Backup): Promise<void> {
  return backup.syncInOrder(() =>
    guard(
      () => syncOnce(backup),
      (failure) => failSync(backup, failure),
    ),
  );
}

export function syncSoon(backup: Backup): void {
  backup.syncLater(uploadDelay, () => syncWithGithub(backup));
}

export async function syncBeforeLeaving(backup: Backup): Promise<void> {
  const step = leaveStep(backup.current());
  await dispatch(step, {
    sync: () => syncWithGithub(backup),
    nothing: () => undefined,
  });
}

async function syncOnce(backup: Backup): Promise<void> {
  const state = backup.current();
  const step = connectionStep(state);
  await dispatch(step, {
    sync: () => compareWithGithub(backup, requireConnection(state.connection)),
    nothing: () => undefined,
  });
}

async function compareWithGithub(backup: Backup, connection: Connection): Promise<void> {
  await checkPrivacy(connection);
  const remote = await readRemote(connection);
  const step = decideSync(backup.current(), remote);
  await dispatch(step, {
    nothing: () => backup.update(reachedState()),
    restore: () => restoreBackup(backup, requireSnapshot(remote.snapshot)),
    write: () => uploadAll(backup, connection, remote),
    askOther: () =>
      backup.update(askingState({ kind: "other", backup: requireSnapshot(remote.snapshot) })),
    askDamaged: () => backup.update(askingState({ kind: "damaged" })),
    refuse: () => requireNoProblem("tooNew"),
  });
}

/** Vor jedem Hochladen, denn die Daten sind nicht verschlüsselt. */
async function checkPrivacy(connection: Connection): Promise<void> {
  const reply = await callGithub(connection.token, repoRequest(connection.repo));
  requireNoProblem(replyProblem(reply));
  requireNoProblem(privacyProblem(reply));
}

async function readRemote(connection: Connection): Promise<RemoteFile> {
  const reply = await callGithub(connection.token, readRequest(connection.repo));
  const accepted = acceptMissing(reply);
  requireNoProblem(replyProblem(accepted));
  return readRemoteFile(accepted);
}

async function restoreBackup(backup: Backup, snapshot: Snapshot): Promise<void> {
  backup.update(syncedState(backup.current(), snapshot));
  await saveInApp(backup);
}

async function uploadAll(
  backup: Backup,
  connection: Connection,
  remote: RemoteFile,
): Promise<void> {
  const state = backup.current();
  const snapshot = ensureSnapshot(state.snapshot, createStamp());
  const uploads = listUploads(state.archive, snapshot);
  backup.update(uploadingState(snapshot, remote.snapshot));
  await inOrder(uploads, remote.sha, (upload, sha) => uploadOne(backup, connection, upload, sha));
}

/** Vermerkt den Versuch vorher. So erkennt die App ihren Stand auch ohne Bestätigung wieder. */
async function uploadOne(
  backup: Backup,
  connection: Connection,
  snapshot: Snapshot,
  sha: string | undefined,
): Promise<string> {
  backup.update({ attemptedId: snapshot.id });
  await saveInApp(backup);
  const text = serializeSnapshot(snapshot);
  const reply = await callGithub(connection.token, uploadRequest(connection.repo, text, sha));
  requireNoProblem(replyProblem(reply));
  const nextSha = uploadedSha(reply);
  backup.update(uploadedState(backup.current(), snapshot, createStamp()));
  await saveInApp(backup);
  return nextSha;
}

function failSync(backup: Backup, failure: Failure): void {
  const problem = problemOf(failure);
  backup.update(syncFailure(backup.current(), problem, createStamp()));
  retryIfUseful(backup, isTemporary(problem));
}

async function retryIfUseful(backup: Backup, canRecover: boolean): Promise<void> {
  const state = backup.current();
  const step = retryStep(state, canRecover);
  await dispatch(step, {
    retry: () => backup.retryLater(retryDelay(state), () => syncWithGithub(backup)),
    nothing: () => undefined,
  });
}
