import { type AppContent, emptyContent } from "../shared";
import type { BackupState } from "./backupState";

export function contentOf(state: BackupState): AppContent {
  return state.snapshot?.content ?? emptyContent;
}
