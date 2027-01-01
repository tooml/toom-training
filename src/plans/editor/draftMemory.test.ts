import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { createTemplate, openDraft } from "./draft";
import { recallDraft, rememberDraft } from "./draftMemory";

const input = { name: "Kraft", description: "Test", weeks: 2, workouts: 1 };
const draft = openDraft(createTemplate("a", input), false);

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  });
});

afterEach(() => vi.unstubAllGlobals());

test("Ein Entwurf ist nach einem Neustart wieder da und lässt sich verwerfen", () => {
  expect(recallDraft()).toBeUndefined();
  expect(rememberDraft(draft)).toBe("");
  expect(recallDraft()).toEqual(draft);
  rememberDraft(undefined);
  expect(recallDraft()).toBeUndefined();
});

test("Ein unlesbarer Entwurf gilt als keiner, ein voller Speicher wird gemeldet", () => {
  for (const text of ["{", "3", "{}", '{"version":2}', '{"version":1,"template":{"weeks":[]}}']) {
    vi.stubGlobal("localStorage", { getItem: () => text });
    expect(recallDraft()).toBeUndefined();
  }
  vi.stubGlobal("localStorage", {
    setItem: () => {
      throw new Error("voll");
    },
  });
  expect(rememberDraft(draft)).toContain("nicht merken");
});
