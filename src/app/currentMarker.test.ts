import { expect, test } from "vitest";
import { currentMarker } from "./currentMarker";

test("Nur der offene Bereich ist markiert", () => {
  expect(currentMarker("plans", "plans")).toBe("page");
  expect(currentMarker("today", "plans")).toBeUndefined();
});
