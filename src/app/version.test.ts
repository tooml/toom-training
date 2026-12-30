import { expect, test } from "vitest";
import { appVersion } from "./version";

test("Die Version besteht aus Datum und Kurz-Hash", () => {
  expect(appVersion).toMatch(/^\d{4}-\d{2}-\d{2} · [0-9a-f]{7,}$/);
});
