import type { AppContent } from "../shared";
import { changedState, settledState } from "./backupState";
import type { Backup } from "./backupStore";
import { contentOf } from "./contentOf";
import { saveInApp } from "./saving";
import { createStamp, nextSnapshot } from "./snapshot";
import { syncSoon } from "./syncing";

/** Für die Anzeige, reagiert auf Änderungen. */
export function readContent(backup: Backup): AppContent {
  return contentOf(backup.state);
}

/** Speichert die Änderung ganz oder gar nicht. Ein Text als Ergebnis sagt, woran es lag. */
export async function editContent(
  backup: Backup,
  change: (content: AppContent) => AppContent,
): Promise<string> {
  const before = backup.current();
  const content = change(contentOf(before));
  const snapshot = nextSnapshot(before.snapshot, content, createStamp());
  backup.update(changedState(before, snapshot));
  await saveInApp(backup);
  const after = backup.current();
  backup.update(settledState(before, after, snapshot));
  syncSoon(backup);
  return after.saveError;
}
