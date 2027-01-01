import { For } from "solid-js";
import { matches } from "../../shared";
import { ariaFlag } from "../ariaFlag";

type ChoiceButtonsProps<Id extends string> = {
  readonly label: string;
  readonly options: readonly { readonly id: Id; readonly name: string }[];
  readonly chosen: Id;
  readonly onChoose: (id: Id) => void;
};

/** Genau eine von wenigen Möglichkeiten, alle nebeneinander zu sehen. */
export function ChoiceButtons<Id extends string>(props: ChoiceButtonsProps<Id>) {
  return (
    <div role="group" aria-label={props.label} class="choice-buttons">
      <For each={props.options}>
        {(option) => (
          <button
            type="button"
            class="weekday"
            aria-pressed={ariaFlag(matches(option.id, props.chosen))}
            onClick={() => props.onChoose(option.id)}
          >
            {option.name}
          </button>
        )}
      </For>
    </div>
  );
}
