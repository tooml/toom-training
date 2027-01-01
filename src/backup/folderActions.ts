import { recallFolder, rememberFolder } from "./folderMemory";
import { readPermission, requestPermission } from "./folderPermission";
import { pickFolder } from "./folderPicker";
import type { FolderTestStore } from "./folderTestState";
import { attempt, noNotice, type Notice, permissionNotice } from "./notice";

export async function restoreFolder(store: FolderTestStore): Promise<void> {
  const notice = await attempt(() => loadRememberedFolder(store), {
    failureText: "Der gemerkte Ordner ließ sich nicht laden.",
  });
  store.finish(notice);
}

export async function chooseFolder(store: FolderTestStore): Promise<void> {
  const notice = await attempt(() => pickAndRemember(store), {
    failureText: "Der Ordner ließ sich nicht wählen.",
    silentError: "AbortError",
  });
  store.finish(notice);
}

export async function allowFolder(store: FolderTestStore): Promise<void> {
  const notice = await attempt(() => askForPermission(store), {
    failureText: "Die Erlaubnis ließ sich nicht erfragen.",
  });
  store.finish(notice);
}

async function loadRememberedFolder(store: FolderTestStore): Promise<Notice> {
  const folder = await recallFolder();
  const permission = await readPermission(folder);
  store.setFolder(folder);
  store.setPermission(permission);
  return noNotice;
}

async function pickAndRemember(store: FolderTestStore): Promise<Notice> {
  const folder = await pickFolder();
  const permission = await readPermission(folder);
  await rememberFolder(folder);
  store.setFolder(folder);
  store.setPermission(permission);
  return permissionNotice(permission);
}

async function askForPermission(store: FolderTestStore): Promise<Notice> {
  const permission = await requestPermission(store.state.folder);
  store.setPermission(permission);
  return permissionNotice(permission);
}
