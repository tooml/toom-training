import { ActionButton } from "./ActionButton";
import { openWhenShown } from "./openWhenShown";

type ChoiceDialogProps = {
  readonly question: string;
  readonly detail: string;
  readonly firstLabel: string;
  readonly secondLabel: string;
  readonly onFirst: () => void;
  readonly onSecond: () => void;
  readonly onCancel: () => void;
};

/** Eine Rückfrage mit zwei Wegen. Sie ist offen, solange sie angezeigt wird. */
export function ChoiceDialog(props: ChoiceDialogProps) {
  let dialog!: HTMLDialogElement;
  openWhenShown(() => dialog);
  return (
    <dialog
      class="confirm-dialog"
      aria-labelledby="choice-question"
      ref={(element) => {
        dialog = element;
      }}
      onCancel={() => props.onCancel()}
    >
      <h2 id="choice-question" class="confirm-question">
        {props.question}
      </h2>
      <p>{props.detail}</p>
      <div class="button-group">
        <ActionButton kind="normal" label={props.firstLabel} onPress={() => props.onFirst()} />
        <ActionButton kind="normal" label={props.secondLabel} onPress={() => props.onSecond()} />
        <ActionButton kind="quiet" label="Abbrechen" onPress={() => props.onCancel()} />
      </div>
    </dialog>
  );
}
