import { createSignal, Show } from "solid-js";
import { ActionButton, ConfirmDialog } from "../shared";

type ConfirmedActionProps = {
  readonly label: string;
  readonly question: string;
  readonly detail: string;
  readonly confirmLabel: string;
  readonly isDisabled?: boolean;
  /** Leer, solange nichts schiefging. */
  readonly problem: string;
  readonly onConfirm: () => void;
};

/** Ein kleiner Knopf, der erst nach einer Rückfrage etwas auslöst. */
export function ConfirmedAction(props: ConfirmedActionProps) {
  const [isAsking, setAsking] = createSignal(false);
  return (
    <>
      <Show when={props.problem}>
        <p role="alert">{props.problem}</p>
      </Show>
      <ActionButton
        kind="quiet"
        label={props.label}
        isDisabled={props.isDisabled}
        onPress={() => setAsking(true)}
      />
      <Show when={isAsking()}>
        <ConfirmDialog
          question={props.question}
          detail={props.detail}
          confirmLabel={props.confirmLabel}
          onConfirm={() => {
            setAsking(false);
            props.onConfirm();
          }}
          onCancel={() => setAsking(false)}
        />
      </Show>
    </>
  );
}
