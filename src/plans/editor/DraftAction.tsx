import { createSignal, Show } from "solid-js";
import { ActionButton, ChoiceDialog } from "../../shared";
import { usePlans } from "../plansStore";
import { runStep } from "../runStep";
import { continueDraft, discardDraft, type DraftLinks } from "./draftActions";
import { startStep } from "./editorView";

type DraftActionProps = DraftLinks & {
  readonly label: string;
  /** Beginnt einen neuen Entwurf. Ein alter ist dann schon verworfen. */
  readonly onStart: () => void;
};

/** Ein Knopf, der einen Entwurf beginnt. Ist schon einer offen, fragt er vorher. */
export function DraftAction(props: DraftActionProps) {
  const plans = usePlans();
  const [isAsking, setAsking] = createSignal(false);
  return (
    <>
      <ActionButton
        kind="normal"
        label={props.label}
        onPress={() =>
          runStep(startStep(plans.drafts.read()), {
            ask: () => setAsking(true),
            start: () => props.onStart(),
          })
        }
      />
      <Show when={isAsking()}>
        <ChoiceDialog
          question="Es gibt schon einen Entwurf"
          detail="Verwerfen löscht, was daran noch nicht gespeichert ist."
          firstLabel="Entwurf fortsetzen"
          secondLabel="Verwerfen"
          onFirst={() => {
            setAsking(false);
            continueDraft(plans, props);
          }}
          onSecond={() => {
            setAsking(false);
            discardDraft(plans);
            props.onStart();
          }}
          onCancel={() => setAsking(false)}
        />
      </Show>
    </>
  );
}
