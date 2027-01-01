export type Notice = {
  readonly kind: "none" | "success" | "error";
  readonly text: string;
  /** Technische Meldung des Browsers, nur bei Fehlern. */
  readonly detail: string;
};

export const noNotice: Notice = { kind: "none", text: "", detail: "" };

type AttemptOptions = {
  readonly failureText: string;
  /** Name eines Fehlers, der keine Meldung auslöst, z. B. eine abgebrochene Auswahl. */
  readonly silentError?: string;
};

/** Führt eine Aktion aus und macht aus einem Fehler eine Meldung. */
export async function attempt(
  action: () => Promise<Notice>,
  options: AttemptOptions,
): Promise<Notice> {
  try {
    return await action();
  } catch (error) {
    const name = error instanceof Error ? error.name : "Error";
    const message = error instanceof Error ? error.message : String(error);
    if (name === options.silentError) return noNotice;
    return { kind: "error", text: options.failureText, detail: `${name}: ${message}` };
  }
}

export function permissionNotice(permission: PermissionState): Notice {
  return permission === "granted"
    ? { kind: "success", text: "Hat geklappt.", detail: "" }
    : { kind: "error", text: "Zugriff wurde nicht erlaubt.", detail: "" };
}
