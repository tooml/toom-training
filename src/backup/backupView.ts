import type { BackupState } from "./backupState";

export type VisibleScreen = "starting" | "startFailed" | "access" | "question" | "open";

export function visibleScreen(state: BackupState): VisibleScreen {
  if (state.access === "unknown") return state.saveError ? "startFailed" : "starting";
  if (state.access === "unsupported" || state.isSkipped) return "open";
  // Ohne Erlaubnis geht es weiter, solange die App ihre Daten hat. Gefragt wird bei Bedarf.
  if (state.access === "locked" && state.snapshot) return "open";
  if (state.access !== "granted") return "access";
  return state.question ? "question" : "open";
}

/** Fertige Werte für den Zugriffs-Bildschirm. Ein leerer Text heißt: nicht anzeigen. */
export type AccessView = {
  readonly text: string;
  readonly folderName: string;
  readonly allowLabel: string;
  readonly chooseLabel: string;
  readonly isChoiceMain: boolean;
};

export function accessView(state: BackupState): AccessView {
  const folderName = state.folder?.name ?? "";
  if (!state.folder) {
    return {
      text: "Wähle den Ordner für deine Sicherung. Liegt dort schon eine, wird sie wiederhergestellt.",
      folderName,
      allowLabel: "",
      chooseLabel: "Ordner wählen",
      isChoiceMain: true,
    };
  }
  if (state.access === "gone") {
    return {
      text: "Dieser Ordner wurde nicht gefunden. Deine Daten in der App sind noch da.",
      folderName,
      allowLabel: "",
      chooseLabel: "Ordner wählen",
      isChoiceMain: true,
    };
  }
  return {
    text: "Hier sichert die App deine Daten.",
    folderName,
    allowLabel: state.access === "failed" ? "Erneut versuchen" : "Zugriff erlauben",
    chooseLabel: "Anderen Ordner wählen",
    isChoiceMain: false,
  };
}

export type SnapshotLabel = { readonly time: string; readonly entry: string };

export type QuestionView = {
  readonly isDamaged: boolean;
  readonly isNewer: boolean;
  readonly own: SnapshotLabel;
  readonly other: SnapshotLabel;
};

export function questionView(state: BackupState): QuestionView {
  const other = state.question?.kind === "newer" ? state.question.backup : undefined;
  const [ownLabel, otherLabel] = [state.snapshot, other].map((snapshot) => {
    const date = new Date(snapshot?.savedAt ?? "");
    const time = Number.isNaN(date.getTime())
      ? "Zeitpunkt unbekannt"
      : date.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "medium" });
    return { time, entry: snapshot?.content.testEntry || "Kein Eintrag" };
  }) as [SnapshotLabel, SnapshotLabel];
  return {
    isDamaged: state.question?.kind === "damaged",
    isNewer: other !== undefined,
    own: ownLabel,
    other: otherLabel,
  };
}

export type BannerView = {
  readonly warning: string;
  readonly reopenLabel: string;
  readonly allowLabel: string;
};

export function bannerView(state: BackupState): BannerView {
  if (state.access === "unsupported") {
    return {
      warning: "Keine Sicherung: Dieser Browser kann keine Ordner öffnen.",
      reopenLabel: "",
      allowLabel: "",
    };
  }
  const label = "Sicherung ausstehend";
  const hasPending = state.snapshot !== undefined && state.snapshot.id !== state.confirmedId;
  const isLocked = state.access === "locked" && state.folder !== undefined;
  return {
    warning: isLocked && hasPending ? state.notice.text : "",
    reopenLabel: state.isSkipped && !isLocked ? label : "",
    allowLabel: isLocked && (hasPending || state.isSkipped) ? label : "",
  };
}

export type EntryView = { readonly text: string; readonly status: string };

export function entryView(state: BackupState): EntryView {
  const id = state.snapshot?.id;
  const text = state.snapshot?.content.testEntry ?? "";
  if (state.saveError) return { text, status: `In der App nicht gespeichert. ${state.saveError}` };
  if (!id) return { text, status: "Noch nichts gespeichert." };
  if (id !== state.storedId) return { text, status: "Wird gespeichert …" };
  if (id !== state.confirmedId) return { text, status: "In der App gespeichert." };
  return { text, status: "In der App und im Ordner gespeichert." };
}
