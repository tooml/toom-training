import { For, Show } from "solid-js";
import { ActionButton } from "../../shared";
import { ariaFlag } from "../ariaFlag";
import { ConfirmedAction } from "../ConfirmedAction";
import { TextInput } from "../TextInput";
import { ValueField } from "../ValueField";
import type { WorkoutRows } from "./editorView";

type WorkoutEditorProps = {
  readonly id: string;
  readonly view: WorkoutRows;
  /** Name und Löschen sind aufgeklappt. */
  readonly isOpen: boolean;
  readonly canRemove: boolean;
  readonly removeDetail: string;
  readonly onToggle: () => void;
  readonly onRename: (name: string) => void;
  readonly onRemove: () => void;
  readonly onAdd: () => void;
  readonly onOpenEntry: (entryIndex: number) => void;
};

/** Ein Training im Editor mit seinen Übungen. */
export function WorkoutEditor(props: WorkoutEditorProps) {
  return (
    <section class="plans-card">
      <div class="workout-head">
        <button
          type="button"
          class="workout-name"
          aria-expanded={ariaFlag(props.isOpen)}
          onClick={() => props.onToggle()}
        >
          {props.view.title}
        </button>
        <ActionButton kind="normal" label="+ Übung" onPress={() => props.onAdd()} />
      </div>
      <Show when={props.isOpen}>
        <div class="workout-panel">
          <ValueField id={props.id} label="Name des Trainings" hint="" problem="">
            <TextInput
              id={props.id}
              kind="text"
              value={props.view.name}
              problem=""
              onInput={props.onRename}
            />
          </ValueField>
          <ConfirmedAction
            label="Training löschen"
            question="Training löschen?"
            detail={props.removeDetail}
            confirmLabel="Löschen"
            problem=""
            isDisabled={!props.canRemove}
            onConfirm={props.onRemove}
          />
        </div>
      </Show>
      <For each={props.view.rows} keyed={false}>
        {(row, index) => (
          <button type="button" class="entry-row" onClick={() => props.onOpenEntry(index)}>
            <span class="plans-strong">{row().name}</span>
            <span>{row().summary}</span>
            <Show when={row().partner}>
              <span class="plans-muted">{row().partner}</span>
            </Show>
          </button>
        )}
      </For>
    </section>
  );
}
