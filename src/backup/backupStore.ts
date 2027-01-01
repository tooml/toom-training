import { createContext, createStore, flush, snapshot, useContext } from "solid-js";
import type { BackupPatch, BackupState } from "./backupState";
import type { Queue, Timer } from "./flow";

/** Regelt, wann gespeichert und hochgeladen wird. */
export type Schedule = {
  readonly saveInOrder: Queue;
  readonly syncInOrder: Queue;
  readonly syncLater: Timer;
  readonly retryLater: Timer;
};

export type Backup = Schedule & {
  /** Für die Anzeige, reagiert auf Änderungen. */
  readonly state: BackupState;
  /** Der Stand in diesem Moment, als einfache Werte. */
  readonly current: () => BackupState;
  readonly update: (patch: BackupPatch) => void;
};

type Draft = { -readonly [Key in keyof BackupState]: BackupState[Key] };

export const BackupContext = createContext<Backup>();

export function createBackupStore(initial: BackupState, schedule: Schedule): Backup {
  const [state, setState] = createStore<Draft>({ ...initial });
  return {
    ...schedule,
    state,
    current: () => snapshot(state),
    update: (patch) => {
      setState((draft) => {
        Object.assign(draft, patch);
      });
      // Ohne flush läse current() bis zum nächsten Microtask noch den alten Stand.
      flush();
    },
  };
}

export function useBackup(): Backup {
  return useContext(BackupContext);
}
