import type { Connection } from "./connection";
import type { Failure } from "./flow";
import type { Problem } from "./problems";
import type { Snapshot, Stamp } from "./snapshot";

/**
 * Was die App über Neustarts hinweg in sich selbst speichert.
 * Ältere Versionen kannten nur `snapshot`. Alles andere beginnt dann leer, also nicht gesichert.
 */
export type SaveRecord = {
  readonly snapshot: Snapshot | undefined;
  /** Abgelöste eigene Stände, die noch in den Verlauf bei GitHub gehören. */
  readonly archive: readonly Snapshot[];
  /** Repo, für das die folgenden Angaben gelten. */
  readonly repo: string | undefined;
  /** Kennung des Stands, der zuletzt sicher bei GitHub lag. */
  readonly uploadedId: string | undefined;
  /** Kennung eines Stands, der dort liegen könnte und den die App ersetzen darf. */
  readonly attemptedId: string | undefined;
  readonly uploadedAt: string | undefined;
  /** Zeitpunkt der ältesten Änderung, die noch nicht bei GitHub ist. */
  readonly pendingSince: string | undefined;
};

export type Question =
  | { readonly kind: "other"; readonly backup: Snapshot }
  | { readonly kind: "damaged" };

export type BackupState = SaveRecord & {
  readonly isLoaded: boolean;
  /** Kennung des Stands, der zuletzt in der App gespeichert wurde. */
  readonly storedId: string | undefined;
  readonly saveError: string;
  readonly connection: Connection | undefined;
  /** Eingabe im Feld „Repo“, solange nicht verbunden ist. Sie übersteht jede neue Anzeige. */
  readonly enteredRepo: string | undefined;
  readonly isConnecting: boolean;
  /** Warum das Verbinden nicht geklappt hat. */
  readonly connectProblem: Problem;
  /** Warum das Sichern gerade nicht klappt. */
  readonly problem: Problem;
  readonly failedTries: number;
  /** Zeitpunkt der letzten Prüfung, für die Dauer seit `pendingSince`. */
  readonly checkedAt: string;
  readonly question: Question | undefined;
  /** Die Auswahl ist bis zum nächsten Start verschoben. */
  readonly isPostponed: boolean;
  readonly mayOverwriteDamaged: boolean;
};

export type BackupPatch = Partial<BackupState>;

export const initialState: BackupState = {
  isLoaded: false,
  snapshot: undefined,
  archive: [],
  repo: undefined,
  uploadedId: undefined,
  attemptedId: undefined,
  uploadedAt: undefined,
  pendingSince: undefined,
  storedId: undefined,
  saveError: "",
  connection: undefined,
  enteredRepo: undefined,
  isConnecting: false,
  connectProblem: "none",
  problem: "none",
  failedTries: 0,
  checkedAt: "",
  question: undefined,
  isPostponed: false,
  mayOverwriteDamaged: false,
};

export function recordOf(state: BackupState): SaveRecord {
  return {
    snapshot: state.snapshot,
    archive: state.archive,
    repo: state.repo,
    uploadedId: state.uploadedId,
    attemptedId: state.attemptedId,
    uploadedAt: state.uploadedAt,
    pendingSince: state.pendingSince,
  };
}

export function storedState(record: SaveRecord): BackupPatch {
  return { storedId: record.snapshot?.id, saveError: "" };
}

/** Übernimmt einen gespeicherten Stand nur, wenn er neuer ist, z. B. aus einem zweiten Fenster. */
export function loadedState(
  state: BackupState,
  record: Partial<SaveRecord> | undefined,
  connection: Connection | undefined,
  stamp: Stamp,
): BackupPatch {
  const opened = { isLoaded: true, connection, saveError: "", checkedAt: stamp.savedAt };
  const snapshot = record?.snapshot;
  if (!record || !snapshot || snapshot.revision <= (state.snapshot?.revision ?? 0)) return opened;
  return {
    ...opened,
    snapshot,
    storedId: snapshot.id,
    archive: record.archive ?? [],
    repo: record.repo,
    uploadedId: record.uploadedId,
    attemptedId: record.attemptedId,
    uploadedAt: record.uploadedAt,
    pendingSince: record.pendingSince,
  };
}

export function changedState(state: BackupState, snapshot: Snapshot): BackupPatch {
  return { snapshot, pendingSince: state.pendingSince ?? snapshot.savedAt };
}

/** Was sich nicht speichern ließ, gilt auch nicht. Sonst sähe es bis zum Neustart gespeichert aus. */
export function settledState(
  before: BackupState,
  after: BackupState,
  attempted: Snapshot,
): BackupPatch {
  if (!after.saveError || after.snapshot?.id !== attempted.id) return {};
  return { snapshot: before.snapshot, pendingSince: before.pendingSince, saveError: "" };
}

/** Bei einem anderen Repo ist nichts von dem bekannt, was dort liegt. */
export function connectedState(state: BackupState, connection: Connection): BackupPatch {
  const reached = {
    connection,
    enteredRepo: undefined,
    problem: "none",
    failedTries: 0,
    isPostponed: false,
  } as const;
  if (state.repo === connection.repo) return reached;
  return {
    ...reached,
    repo: connection.repo,
    uploadedId: undefined,
    attemptedId: undefined,
    uploadedAt: undefined,
    question: undefined,
    mayOverwriteDamaged: false,
  };
}

export function disconnectedState(): BackupPatch {
  return {
    connection: undefined,
    connectProblem: "none",
    problem: "none",
    failedTries: 0,
    question: undefined,
    mayOverwriteDamaged: false,
  };
}

/** GitHub hat geantwortet, und es gibt gerade nichts weiter zu klären. */
export function reachedState(): BackupPatch {
  return { problem: "none", failedTries: 0, question: undefined };
}

export function askingState(question: Question): BackupPatch {
  return { problem: "none", failedTries: 0, question };
}

/** Der Stand der App und der bei GitHub sind gleich. */
export function syncedState(state: BackupState, snapshot: Snapshot): BackupPatch {
  const isSame = state.uploadedId === snapshot.id;
  return {
    snapshot,
    uploadedId: snapshot.id,
    attemptedId: undefined,
    uploadedAt: isSame ? (state.uploadedAt ?? snapshot.savedAt) : snapshot.savedAt,
    pendingSince: undefined,
    problem: "none",
    failedTries: 0,
    question: undefined,
    mayOverwriteDamaged: false,
  };
}

/** Was gerade bei GitHub liegt, ist gelesen und darf ersetzt werden. */
export function uploadingState(snapshot: Snapshot, known: Snapshot | undefined): BackupPatch {
  return { snapshot, uploadedId: known?.id };
}

/** Wurde während des Hochladens weitergetippt, bleibt die neuere Eingabe als ausstehend stehen. */
export function uploadedState(state: BackupState, uploaded: Snapshot, stamp: Stamp): BackupPatch {
  const isCurrent = state.snapshot?.id === uploaded.id;
  return {
    uploadedId: uploaded.id,
    attemptedId: undefined,
    uploadedAt: stamp.savedAt,
    pendingSince: isCurrent ? undefined : state.snapshot?.savedAt,
    archive: state.archive.filter((entry) => entry.id !== uploaded.id),
    problem: "none",
    failedTries: 0,
    question: undefined,
    mayOverwriteDamaged: false,
  };
}

/** Der eigene Stand gilt. Der andere bleibt im Verlauf bei GitHub. */
export function keptState(
  state: BackupState,
  kept: Snapshot,
  other: Snapshot,
  stamp: Stamp,
): BackupPatch {
  return {
    snapshot: kept,
    attemptedId: other.id,
    pendingSince: state.pendingSince ?? stamp.savedAt,
    question: undefined,
  };
}

/** Der Stand von GitHub gilt. Der eigene wird noch in den Verlauf hochgeladen. */
export function takenState(
  state: BackupState,
  taken: Snapshot,
  other: Snapshot,
  stamp: Stamp,
): BackupPatch {
  return {
    snapshot: taken,
    archive: state.snapshot ? [...state.archive, state.snapshot] : state.archive,
    uploadedId: other.id,
    attemptedId: undefined,
    pendingSince: stamp.savedAt,
    question: undefined,
  };
}

/** Ohne Verbindung ist ein Fehler aus einem noch laufenden Versuch ohne Bedeutung. */
export function syncFailure(state: BackupState, problem: Problem, stamp: Stamp): BackupPatch {
  if (!state.connection) return {};
  return { problem, failedTries: state.failedTries + 1, checkedAt: stamp.savedAt };
}

export function saveFailure(failure: Failure): BackupPatch {
  return { saveError: `${failure.name}: ${failure.message}` };
}
