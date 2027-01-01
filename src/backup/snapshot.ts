export type AppContent = {
  readonly testEntry: string;
};

/** Ein vollständiger Stand der App-Daten, in der App und im Ordner gleich aufgebaut. */
export type Snapshot = {
  readonly format: 1;
  readonly id: string;
  /** Steigt mit jeder Änderung. So ist der neuere Stand auch bei verstellter Uhr erkennbar. */
  readonly revision: number;
  readonly savedAt: string;
  readonly content: AppContent;
};

export type Stamp = {
  readonly id: string;
  readonly savedAt: string;
};

export function createStamp(): Stamp {
  return { id: crypto.randomUUID(), savedAt: new Date().toISOString() };
}

export function nextSnapshot(
  previous: Snapshot | undefined,
  content: AppContent,
  stamp: Stamp,
): Snapshot {
  return { format: 1, ...stamp, revision: (previous?.revision ?? 0) + 1, content };
}

/** Derselbe Inhalt als neuester Stand, auch gegenüber dem Stand im Ordner. */
export function supersede(own: Snapshot, other: Snapshot, stamp: Stamp): Snapshot {
  return {
    ...own,
    id: stamp.id,
    revision: Math.max(own.revision, other.revision) + 1,
  };
}

export function serializeSnapshot(snapshot: Snapshot): string {
  return `${JSON.stringify(snapshot, null, 2)}\n`;
}
