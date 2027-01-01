import { createContext, createStore, useContext } from "solid-js";
import type { Notice } from "./notice";

export type FolderTestState = {
  readonly isSupported: boolean;
  /** Erst wahr, wenn nach einem gemerkten Ordner gesucht wurde. */
  readonly isChecked: boolean;
  readonly folder: FileSystemDirectoryHandle | undefined;
  readonly permission: PermissionState;
  readonly notice: Notice;
};

export type FolderTestStore = {
  readonly state: FolderTestState;
  readonly setFolder: (folder: FileSystemDirectoryHandle | undefined) => void;
  readonly setPermission: (permission: PermissionState) => void;
  readonly finish: (notice: Notice) => void;
};

type Draft = { -readonly [Key in keyof FolderTestState]: FolderTestState[Key] };

export const FolderTestContext = createContext<FolderTestStore>();

export function createFolderTestStore(isSupported: boolean, notice: Notice): FolderTestStore {
  const [state, setState] = createStore<Draft>({
    isSupported,
    isChecked: false,
    folder: undefined,
    permission: "prompt",
    notice,
  });
  return {
    state,
    setFolder: (folder) =>
      setState((draft) => {
        draft.folder = folder;
      }),
    setPermission: (permission) =>
      setState((draft) => {
        draft.permission = permission;
      }),
    finish: (result) =>
      setState((draft) => {
        draft.notice = result;
        draft.isChecked = true;
      }),
  };
}

export function useFolderTest(): FolderTestStore {
  return useContext(FolderTestContext);
}
