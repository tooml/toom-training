/** Liest eine gewählte Datei. Was sich nicht lesen lässt oder viel zu groß ist, ergibt keinen Text. */
export async function readFileText(file: File): Promise<string> {
  const largestSize = 5_000_000;
  if (file.size > largestSize) return "";
  try {
    return await file.text();
  } catch {
    return "";
  }
}
