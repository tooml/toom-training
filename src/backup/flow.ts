export type Failure = {
  readonly name: string;
  readonly message: string;
};

/** Führt eine Aktion aus und meldet einen Fehler, statt ihn weiterzugeben. */
export async function guard(
  action: () => Promise<void>,
  onFailure: (failure: Failure) => void,
): Promise<void> {
  try {
    await action();
  } catch (error) {
    onFailure(
      error instanceof Error
        ? { name: error.name, message: error.message }
        : { name: "Error", message: String(error) },
    );
  }
}

/** Führt die Aktion aus, die zum Schlüssel gehört. */
export async function dispatch<Key extends string>(
  key: Key,
  actions: Readonly<Record<Key, () => void | Promise<void>>>,
): Promise<void> {
  await actions[key]();
}

export type Queue = (task: () => Promise<void>) => Promise<void>;

/**
 * Lässt gleichartige Aufgaben nacheinander laufen. Höchstens eine wartet, denn sie liest beim
 * Start den neuesten Stand und erledigt damit alle weiteren mit.
 */
export function createQueue(): Queue {
  let last: Promise<void> = Promise.resolve();
  let waiting: Promise<void> | undefined;
  return (task) => {
    if (waiting) return waiting;
    const next = last.then(() => {
      waiting = undefined;
      return task();
    });
    waiting = next;
    last = next.catch(() => undefined);
    return next;
  };
}

/** Führt Schritte nacheinander aus. Jeder bekommt das Ergebnis des vorigen. */
export async function inOrder<Item, Result>(
  items: readonly Item[],
  first: Result,
  step: (item: Item, previous: Result) => Promise<Result>,
): Promise<Result> {
  let result = first;
  for (const item of items) result = await step(item, result);
  return result;
}

export type Timer = (delay: number, action: () => void) => void;

/** Jeder neue Auftrag ersetzt den vorigen. So läuft er erst, wenn Ruhe ist. */
export function createTimer(): Timer {
  let id: ReturnType<typeof setTimeout> | undefined;
  return (delay, action) => {
    clearTimeout(id);
    id = setTimeout(action, delay);
  };
}
