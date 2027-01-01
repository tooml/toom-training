import { createContext, createStore, flush, snapshot, useContext } from "solid-js";
import type { BackupPatch, BackupState } from "./backupState";
import type { Queue } from "./flow";

export type Backup = {
  /** Für die Anzeige, reagiert auf Änderungen. */
  readonly state: BackupState;
  /** Der Stand in diesem Moment, als einfache Werte. */
  readonly current: () => BackupState;
  readonly update: (patch: BackupPatch) => void;
  readonly saveInOrder: Queue;
  readonly syncInOrder: Queue;
};

type Draft = { -readonly [Key in keyof BackupState]: BackupState[Key] };

export const BackupContext = createContext<Backup>();

export function createBackupStore(
  initial: BackupState,
  saveInOrder: Queue,
  syncInOrder: Queue,
): Backup {
  const [state, setState] = createStore<Draft>({ ...initial });
  return {
    state,
    current: () => snapshot(state),
    update: (patch) => {
      setState((draft) => {
        Object.assign(draft, patch);
      });
      // Ohne flush läse current() bis zum nächsten Microtask noch den alten Stand.
      flush();
    },
    saveInOrder,
    syncInOrder,
  };
}

export function useBackup(): Backup {
  return useContext(BackupContext);
}
