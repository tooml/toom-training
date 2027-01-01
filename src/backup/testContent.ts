export const testFileName = "toom-training-test.json";

export type TestContent = {
  readonly text: string;
  readonly writtenAt: string;
};

export function createTestContent(now: Date): TestContent {
  return { text: "Erfundener Testinhalt", writtenAt: now.toISOString() };
}

export function serializeTestContent(content: TestContent): string {
  return `${JSON.stringify(content, null, 2)}\n`;
}

/** Die Datei kann außerhalb der App geändert worden sein, deshalb wird ihr Aufbau geprüft. */
export function parseTestContent(source: string): TestContent {
  const value = JSON.parse(source) as Partial<Record<keyof TestContent, unknown>> | null;
  if (typeof value?.text !== "string" || typeof value.writtenAt !== "string") {
    throw new Error("Text oder Uhrzeit fehlt in der Datei");
  }
  return { text: value.text, writtenAt: value.writtenAt };
}

/** Eine unlesbare Uhrzeit wird so gezeigt, wie sie in der Datei steht. */
export function describeTestContent(content: TestContent): string {
  const date = new Date(content.writtenAt);
  const time = Number.isNaN(date.getTime())
    ? content.writtenAt
    : date.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "medium" });
  return `„${content.text}“, geschrieben: ${time}`;
}
