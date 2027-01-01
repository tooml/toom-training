import type { BackupState } from "./backupState";
import { connectProblemTexts, problemTexts } from "./problems";

export type VisibleScreen = "starting" | "startFailed" | "question" | "open";

export function visibleScreen(state: BackupState): VisibleScreen {
  if (!state.isLoaded) return state.saveError ? "startFailed" : "starting";
  return state.question && !state.isPostponed ? "question" : "open";
}

/** Fertige Werte für den Abschnitt unter Mehr. Ein leerer Text heißt: nicht anzeigen. */
export type SectionView = {
  readonly isConnected: boolean;
  readonly repo: string;
  readonly enteredRepo: string;
  readonly saveStatus: string;
  readonly lastBackup: string;
  readonly problem: string;
  readonly canRetry: boolean;
  readonly canAnswer: boolean;
  readonly needsInput: boolean;
  readonly connectProblem: string;
  readonly isConnecting: boolean;
  readonly connectLabel: string;
};

export function sectionView(state: BackupState, saveStatus: string): SectionView {
  const time = new Date(state.uploadedAt ?? "");
  const needsInput =
    !state.connection || ["token", "forbidden", "notFound"].includes(state.problem);
  return {
    isConnected: state.connection !== undefined,
    repo: state.connection?.repo ?? "",
    enteredRepo: state.enteredRepo ?? state.connection?.repo ?? "",
    saveStatus,
    lastBackup: Number.isNaN(time.getTime())
      ? "Noch nichts gesichert."
      : `Letzte Sicherung: ${time.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" })}`,
    problem: problemTexts[state.problem],
    canRetry: state.problem !== "none",
    canAnswer: state.question !== undefined,
    needsInput,
    connectProblem: connectProblemTexts[state.connectProblem],
    isConnecting: state.isConnecting,
    connectLabel: state.isConnecting ? "Wird geprüft …" : "Verbinden",
  };
}

export type SnapshotLabel = { readonly time: string; readonly entry: string };

export type QuestionView = {
  readonly isDamaged: boolean;
  readonly isOther: boolean;
  readonly own: SnapshotLabel;
  readonly other: SnapshotLabel;
};

export function questionView(state: BackupState): QuestionView {
  const other = state.question?.kind === "other" ? state.question.backup : undefined;
  const [ownLabel, otherLabel] = [state.snapshot, other].map((snapshot) => {
    const date = new Date(snapshot?.savedAt ?? "");
    const time = Number.isNaN(date.getTime())
      ? "Zeitpunkt unbekannt"
      : date.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "medium" });
    const templates = snapshot?.content.templates.length ?? 0;
    const exercises = snapshot?.content.exercises.length ?? 0;
    const plans = snapshot?.content.plans.length ?? 0;
    const entry =
      `${plans} ${plans === 1 ? "Plan" : "Pläne"}, ` +
      `${templates} ${templates === 1 ? "Template" : "Templates"}, ` +
      `${exercises} ${exercises === 1 ? "Übung" : "Übungen"}`;
    return { time, entry };
  }) as [SnapshotLabel, SnapshotLabel];
  return {
    isDamaged: state.question?.kind === "damaged",
    isOther: other !== undefined,
    own: ownLabel,
    other: otherLabel,
  };
}

/** Kurze Ausfälle stören nicht. Gemeldet wird, was liegen bleibt oder eine Handlung braucht. */
export function bannerText(state: BackupState): string {
  if (!state.connection) return "Keine Sicherung eingerichtet";
  const isTemporary = ["none", "offline", "busy", "failed"].includes(state.problem);
  const pendingFor = Date.parse(state.checkedAt) - Date.parse(state.pendingSince ?? "");
  const isOverdue = pendingFor > 24 * 60 * 60 * 1000;
  return !isTemporary || isOverdue || state.question ? "Sicherung ausstehend" : "";
}

/** Wo der aktuelle Stand schon sicher liegt. */
export function saveStatusText(state: BackupState): string {
  const id = state.snapshot?.id;
  if (state.saveError) return `In der App nicht gespeichert. ${state.saveError}`;
  if (!id) return "Noch nichts gespeichert.";
  if (id !== state.storedId) return "Wird gespeichert …";
  if (id !== state.uploadedId) return "In der App gespeichert.";
  return "In der App und bei GitHub gespeichert.";
}
