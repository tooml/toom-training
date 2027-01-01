import type { Weekday } from "../shared";

export function pressedFlag(chosen: readonly Weekday[], day: Weekday): "true" | "false" {
  return chosen.includes(day) ? "true" : "false";
}
