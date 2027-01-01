import { createSignal, Show } from "solid-js";
import { ActionButton, ConfirmDialog } from "../shared";
import { deleteTemplate } from "./templateActions";
import { usePlans } from "./plansStore";

type DeleteTemplateProps = {
  readonly templateId: string;
  readonly onDeleted: () => void;
};

/** Löschen mit Rückfrage. */
export function DeleteTemplate(props: DeleteTemplateProps) {
  const plans = usePlans();
  const [isAsking, setAsking] = createSignal(false);
  const [problem, setProblem] = createSignal("");
  return (
    <>
      <Show when={problem()}>
        <p role="alert">Nicht gelöscht. {problem()}</p>
      </Show>
      <ActionButton kind="quiet" label="Template löschen" onPress={() => setAsking(true)} />
      <Show when={isAsking()}>
        <ConfirmDialog
          question="Template löschen?"
          detail="Die Übungen daraus bleiben in der App."
          confirmLabel="Löschen"
          onConfirm={() => {
            setAsking(false);
            deleteTemplate(plans, props.templateId, props.onDeleted, setProblem);
          }}
          onCancel={() => setAsking(false)}
        />
      </Show>
    </>
  );
}
