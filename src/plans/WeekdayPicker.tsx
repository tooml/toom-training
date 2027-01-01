import { For } from "solid-js";
import type { Weekday } from "../shared";
import { pressedFlag } from "./pressedFlag";
import { weekdayNames } from "./planCardView";

type WeekdayPickerProps = {
  readonly chosen: readonly Weekday[];
  readonly onToggle: (day: Weekday) => void;
};

export function WeekdayPicker(props: WeekdayPickerProps) {
  return (
    <div class="weekday-picker" role="group" aria-labelledby="weekday-label">
      <For each={weekdayNames}>
        {(day) => (
          <button
            type="button"
            class="weekday"
            aria-pressed={pressedFlag(props.chosen, day.id)}
            onClick={() => props.onToggle(day.id)}
          >
            {day.label}
          </button>
        )}
      </For>
    </div>
  );
}
