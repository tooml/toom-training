export function canOpenFolders(): boolean {
  return "showDirectoryPicker" in window;
}

export function pickFolder(): Promise<FileSystemDirectoryHandle> {
  return window.showDirectoryPicker({ mode: "readwrite" });
}
