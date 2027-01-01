import { currentTime } from "./clock";
import { checkFolderExists, readTextFile, requireFolder, writeTextFile } from "./folderFiles";
import { readPermission } from "./folderPermission";
import type { FolderTestStore } from "./folderTestState";
import { attempt, type Notice, successNotice } from "./notice";
import {
  createTestContent,
  describeTestContent,
  parseTestContent,
  serializeTestContent,
  testFileName,
} from "./testContent";

export async function writeTestFile(store: FolderTestStore): Promise<void> {
  const notice = await attempt(() => writeContent(store.state.folder), {
    failureText: "Die Testdatei ließ sich nicht schreiben.",
  });
  store.finish(notice);
  await refreshPermission(store);
}

export async function readTestFile(store: FolderTestStore): Promise<void> {
  const notice = await attempt(() => readContent(store.state.folder), {
    failureText: "Die Testdatei ließ sich nicht lesen.",
    knownErrors: { NotFoundError: "Keine Testdatei gefunden." },
  });
  store.finish(notice);
  await refreshPermission(store);
}

async function writeContent(chosen: FileSystemDirectoryHandle | undefined): Promise<Notice> {
  const folder = requireFolder(chosen);
  const now = currentTime();
  const content = createTestContent(now);
  const text = serializeTestContent(content);
  await writeTextFile(folder, testFileName, text);
  const description = describeTestContent(content);
  return successNotice("Testdatei geschrieben.", description);
}

async function readContent(chosen: FileSystemDirectoryHandle | undefined): Promise<Notice> {
  const folder = requireFolder(chosen);
  await checkFolderExists(folder);
  const text = await readTextFile(folder, testFileName);
  const content = parseTestContent(text);
  const description = describeTestContent(content);
  return successNotice("Testdatei gelesen.", description);
}

/** Chrome kann die Erlaubnis zwischendurch entziehen. */
async function refreshPermission(store: FolderTestStore): Promise<void> {
  const permission = await readPermission(store.state.folder);
  store.setPermission(permission);
}
