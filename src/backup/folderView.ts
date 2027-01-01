import type { FolderTestState } from "./folderTestState";

/** Fertige Werte für die Anzeige. Ein leerer Text heißt: nicht anzeigen. */
export type FolderView = {
  readonly isUnsupported: boolean;
  readonly folderName: string;
  readonly permissionText: string;
  readonly needsPermission: boolean;
  readonly canUseFile: boolean;
  readonly chooseLabel: string;
};

const permissionTexts: Record<PermissionState, string> = {
  granted: "Zugriff ist erlaubt",
  prompt: "Zugriff muss neu erlaubt werden",
  denied: "Zugriff ist abgelehnt",
};

export function folderView(state: FolderTestState): FolderView {
  const isReady = state.isSupported && state.isChecked;
  const hasFolder = isReady && state.folder !== undefined;
  return {
    isUnsupported: !state.isSupported,
    folderName: hasFolder ? (state.folder?.name ?? "") : "",
    permissionText: permissionTexts[state.permission],
    needsPermission: hasFolder && state.permission !== "granted",
    canUseFile: hasFolder && state.permission === "granted",
    chooseLabel: !isReady ? "" : hasFolder ? "Anderen Ordner wählen" : "Ordner wählen",
  };
}
