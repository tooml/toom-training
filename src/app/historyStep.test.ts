import { expect, test } from "vitest";
import { chooseHistoryStep } from "./historyStep";

test("Von Heute aus entsteht ein neuer Eintrag", () => {
  expect(chooseHistoryStep("today", "plans")).toBe("push");
});

test("Zwischen anderen Bereichen wird der Eintrag ersetzt", () => {
  expect(chooseHistoryStep("plans", "progress")).toBe("replace");
  expect(chooseHistoryStep("progress", "more")).toBe("replace");
});

test("Zu Heute geht es über den vorhandenen Eintrag zurück", () => {
  expect(chooseHistoryStep("more", "today")).toBe("back");
});

test("Der offene Bereich ändert den Verlauf nicht", () => {
  expect(chooseHistoryStep("today", "today")).toBe("stay");
  expect(chooseHistoryStep("plans", "plans")).toBe("stay");
});
