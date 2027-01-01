/** Ohne Grund ist nichts schiefgegangen, dann bleibt auch der Text leer. */
export function problemText(result: string, reason: string): string {
  return reason ? `${result} ${reason}` : "";
}
