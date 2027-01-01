// Teile der File System Access API, die in den Typen von TypeScript fehlen.

type FolderPermissionOptions = { readonly mode: "read" | "readwrite" };

interface FileSystemHandle {
  queryPermission(options: FolderPermissionOptions): Promise<PermissionState>;
  requestPermission(options: FolderPermissionOptions): Promise<PermissionState>;
}

interface Window {
  showDirectoryPicker(options: FolderPermissionOptions): Promise<FileSystemDirectoryHandle>;
}
