/** Leert das Feld danach. Sonst meldet es dieselbe, inzwischen korrigierte Datei nicht noch einmal. */
export function takeFile(input: HTMLInputElement, onChoose: (file: File) => void): void {
  const file = input.files?.[0];
  if (file) onChoose(file);
  input.value = "";
}
