import type { Connection } from "./connection";

/** Verhindert das normale Absenden, sonst lädt der Browser die Seite neu. */
export function readConnectForm(event: SubmitEvent): Connection {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const valueOf = (id: string) => form.querySelector<HTMLInputElement>(`#${id}`)?.value ?? "";
  return { repo: valueOf("backup-repo"), token: valueOf("backup-token") };
}
