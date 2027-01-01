/** Ohne Ordner gibt es noch keine Erlaubnis, sie müsste erst erfragt werden. */
export async function readPermission(
  folder: FileSystemDirectoryHandle | undefined,
): Promise<PermissionState> {
  return folder ? folder.queryPermission({ mode: "readwrite" }) : "prompt";
}

export async function requestPermission(
  folder: FileSystemDirectoryHandle | undefined,
): Promise<PermissionState> {
  return folder ? folder.requestPermission({ mode: "readwrite" }) : "prompt";
}
