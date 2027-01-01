export type FolderAccess = "unsupported" | "none" | "locked" | "granted";

export async function findAccess(
  folder: FileSystemDirectoryHandle | undefined,
): Promise<FolderAccess> {
  if (!("showDirectoryPicker" in window)) return "unsupported";
  if (!folder) return "none";
  const permission = await folder.queryPermission({ mode: "readwrite" });
  return permission === "granted" ? "granted" : "locked";
}

export function hasUserActivation(): boolean {
  return navigator.userActivation?.isActive ?? true;
}

/** Chrome erlaubt die Frage nur direkt nach einem Fingertipp. */
export async function requestAccess(folder: FileSystemDirectoryHandle): Promise<FolderAccess> {
  const permission = await folder.requestPermission({ mode: "readwrite" });
  return permission === "granted" ? "granted" : "locked";
}
