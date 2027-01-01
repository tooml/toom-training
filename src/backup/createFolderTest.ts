import { canOpenFolders } from "./folderPicker";
import { createFolderTestStore, type FolderTestStore } from "./folderTestState";
import { noNotice } from "./notice";

export function createFolderTest(): FolderTestStore {
  const isSupported = canOpenFolders();
  return createFolderTestStore(isSupported, noNotice);
}
