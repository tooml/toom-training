import { createSignal } from "solid-js";
import { ConfirmedAction } from "./ConfirmedAction";
import { usePlans } from "./plansStore";
import { problemText } from "./problemText";
import { deleteTemplate } from "./templateActions";

type DeleteTemplateProps = {
  readonly templateId: string;
  readonly onDeleted: () => void;
};

/** Löschen mit Rückfrage. */
export function DeleteTemplate(props: DeleteTemplateProps) {
  const plans = usePlans();
  const [problem, setProblem] = createSignal("");
  return (
    <ConfirmedAction
      label="Template löschen"
      question="Template löschen?"
      detail="Pläne und Übungen daraus bleiben in der App."
      confirmLabel="Löschen"
      problem={problemText("Nicht gelöscht.", problem())}
      onConfirm={() => deleteTemplate(plans, props.templateId, props.onDeleted, setProblem)}
    />
  );
}
