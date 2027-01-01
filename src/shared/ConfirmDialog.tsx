import { ActionButton } from "./ActionButton";
import { openWhenShown } from "./openWhenShown";

type ConfirmDialogProps = {
  readonly question: string;
  readonly detail: string;
  readonly confirmLabel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
};

/** Eine Rückfrage. Sie ist offen, solange sie angezeigt wird. */
export function ConfirmDialog(props: ConfirmDialogProps) {
  let dialog!: HTMLDialogElement;
  openWhenShown(() => dialog);
  return (
    <dialog
      class="confirm-dialog"
      aria-labelledby="confirm-question"
      ref={(element) => {
        dialog = element;
      }}
      onCancel={() => props.onCancel()}
    >
      <h2 id="confirm-question" class="confirm-question">
        {props.question}
      </h2>
      <p>{props.detail}</p>
      <div class="button-group">
        <ActionButton kind="normal" label={props.confirmLabel} onPress={() => props.onConfirm()} />
        <ActionButton kind="quiet" label="Abbrechen" onPress={() => props.onCancel()} />
      </div>
    </dialog>
  );
}
