export type StoreName = "records" | "connections";

/** Der Name stammt aus dem Ordner-Test. Er bleibt, damit gespeicherte Daten erhalten sind. */
const databaseName = "toom-training-folder-test";

export const currentKey = "current";

export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const storeNames: readonly StoreName[] = ["records", "connections"];
    const request = indexedDB.open(databaseName, 3);
    request.onupgradeneeded = () => {
      for (const name of storeNames) {
        if (!request.result.objectStoreNames.contains(name)) request.result.createObjectStore(name);
      }
      // Früher lag hier der gemerkte Ordner.
      if (request.result.objectStoreNames.contains("folders")) {
        request.result.deleteObjectStore("folders");
      }
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Die App ist noch in einem anderen Fenster offen"));
  });
}

/** Fertig erst, wenn die Daten wirklich auf dem Speicher liegen. */
export function writeValue(
  database: IDBDatabase,
  store: StoreName,
  key: string,
  value: unknown,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(store, "readwrite", { durability: "strict" });
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
    transaction.objectStore(store).put(value, key);
  });
}

export function readValue(database: IDBDatabase, store: StoreName, key: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const request = database.transaction(store).objectStore(store).get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function deleteValue(database: IDBDatabase, store: StoreName, key: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(store, "readwrite", { durability: "strict" });
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
    transaction.objectStore(store).delete(key);
  });
}

export function closeDatabase(database: IDBDatabase): void {
  database.close();
}

/** Bittet den Browser, die Daten bei knappem Speicher nicht von selbst zu löschen. */
export async function protectFromEviction(): Promise<void> {
  await navigator.storage?.persist?.();
}
