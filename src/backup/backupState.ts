import type { Failure } from "./flow";
import type { FolderAccess } from "./folderPermission";
import type { Snapshot } from "./snapshot";

/** Was die App über Neustarts hinweg in sich selbst speichert. */
export type SaveRecord = {
  readonly snapshot: Snapshot | undefined;
  /** Kennung des letzten Stands, der sicher im Ordner liegt. */
  readonly confirmedId: string | undefined;
  /** Kennung eines weiteren Stands im Ordner, den die App kennt und ersetzen darf. */
  readonly expectedId: string | undefined;
};

export type Question =
  | { readonly kind: "newer"; readonly backup: Snapshot }
  | { readonly kind: "damaged" };

export type Notice = {
  readonly text: string;
  /** Technische Meldung des Browsers. */
  readonly detail: string;
};

export type BackupState = SaveRecord & {
  readonly access: FolderAccess | "unknown" | "gone" | "failed";
  readonly folder: FileSystemDirectoryHandle | undefined;
  /** Kennung des Stands, der zuletzt in der App gespeichert wurde. */
  readonly storedId: string | undefined;
  readonly question: Question | undefined;
  readonly mayOverwriteDamaged: boolean;
  readonly isSkipped: boolean;
  /** Von der Frage an Chrome bis zum Ende des Sicherns danach. */
  readonly isAsking: boolean;
  /** Wurde abgelehnt, fragt die App bis zum nächsten Start nicht mehr von selbst. */
  readonly isDeclined: boolean;
  readonly notice: Notice;
  readonly saveError: string;
};

export type BackupPatch = Partial<BackupState>;

export const noNotice: Notice = { text: "", detail: "" };

export const initialState: BackupState = {
  access: "unknown",
  folder: undefined,
  snapshot: undefined,
  confirmedId: undefined,
  expectedId: undefined,
  storedId: undefined,
  question: undefined,
  mayOverwriteDamaged: false,
  isSkipped: false,
  isAsking: false,
  isDeclined: false,
  notice: noNotice,
  saveError: "",
};

export function recordOf(state: BackupState): SaveRecord {
  return {
    snapshot: state.snapshot,
    confirmedId: state.confirmedId,
    expectedId: state.expectedId,
  };
}

export function storedState(record: SaveRecord): BackupPatch {
  return { storedId: record.snapshot?.id, saveError: "" };
}

/**
 * Übernimmt einen gespeicherten Stand nur, wenn er neuer ist, z. B. aus einem zweiten Fenster.
 * Ein gerade gewählter Ordner bleibt.
 */
export function loadedState(
  state: BackupState,
  record: SaveRecord | undefined,
  folder: FileSystemDirectoryHandle | undefined,
): BackupPatch {
  const isNewer = (record?.snapshot?.revision ?? 0) > (state.snapshot?.revision ?? 0);
  const loaded = isNewer ? { ...record, storedId: record?.snapshot?.id } : {};
  return { ...loaded, folder: state.folder ?? folder, saveError: "" };
}

/** Der Stand der App und der neueste Stand im Ordner sind gleich. */
export function syncedState(snapshot: Snapshot): BackupPatch {
  return {
    access: "granted",
    snapshot,
    confirmedId: snapshot.id,
    expectedId: snapshot.id,
    question: undefined,
    mayOverwriteDamaged: false,
    isSkipped: false,
    isDeclined: false,
    notice: noNotice,
  };
}

/** Wurde während des Schreibens weitergetippt, bleibt die neuere Eingabe stehen. */
export function writtenState(written: Snapshot): BackupPatch {
  return {
    access: "granted",
    confirmedId: written.id,
    expectedId: written.id,
    question: undefined,
    mayOverwriteDamaged: false,
    isSkipped: false,
    isDeclined: false,
    notice: noNotice,
  };
}

export function chosenFolderState(folder: FileSystemDirectoryHandle): BackupPatch {
  return { folder, mayOverwriteDamaged: false, notice: noNotice };
}

export function refusedState(): BackupPatch {
  return {
    access: "locked",
    isDeclined: true,
    notice: { text: "Zugriff wurde nicht erlaubt.", detail: "" },
  };
}

export function syncFailure(failure: Failure): BackupPatch {
  const detail = `${failure.name}: ${failure.message}`;
  if (failure.name === "NotFoundError") {
    return { access: "gone", notice: { text: "", detail } };
  }
  if (failure.name === "NotAllowedError") {
    return { access: "locked", notice: { text: "", detail } };
  }
  return { access: "failed", notice: { text: "Die Sicherung hat nicht geklappt.", detail } };
}

/** Eine abgebrochene Auswahl ist kein Fehler. */
export function pickFailure(failure: Failure): BackupPatch {
  if (failure.name === "AbortError") return {};
  const detail = `${failure.name}: ${failure.message}`;
  return { notice: { text: "Der Ordner ließ sich nicht wählen.", detail } };
}

export function permissionFailure(failure: Failure): BackupPatch {
  const detail = `${failure.name}: ${failure.message}`;
  return {
    isAsking: false,
    isDeclined: true,
    notice: { text: "Die Erlaubnis ließ sich nicht erfragen.", detail },
  };
}

export function saveFailure(failure: Failure): BackupPatch {
  return { saveError: `${failure.name}: ${failure.message}` };
}
