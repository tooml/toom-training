import { For } from "solid-js";
import { matches } from "../../shared";

type SelectFieldProps<Id extends string> = {
  readonly id: string;
  readonly label: string;
  readonly options: readonly { readonly id: Id; readonly name: string }[];
  readonly chosen: Id;
  readonly onChoose: (id: Id) => void;
};

/** Ein Auswahlfeld des Browsers mit Beschriftung. Auch die offene Liste sieht aus wie die App. */
export function SelectField<Id extends string>(props: SelectFieldProps<Id>) {
  return (
    <div class="editor-field">
      <label for={props.id}>{props.label}</label>
      <select
        id={props.id}
        class="value-input select-input"
        onChange={(event) => props.onChoose(event.currentTarget.value as Id)}
      >
        <For each={props.options}>
          {(option) => (
            <option value={option.id} selected={matches(option.id, props.chosen)}>
              {option.name}
            </option>
          )}
        </For>
      </select>
    </div>
  );
}
