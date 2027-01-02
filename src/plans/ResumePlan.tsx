import { createSignal, Show } from "solid-js";
import { ActionButton, ConfirmDialog } from "../shared";
import { continuePlan } from "./planActions";
import { chooseResumeStep } from "./planCardView";
import { findRunningPlan } from "./planLibrary";
import { usePlans } from "./plansStore";
import { problemText } from "./problemText";
import { runStep } from "./runStep";

type ResumePlanProps = { readonly planId: string };

/** Setzt einen beendeten Plan fort. Läuft schon ein anderer, fragt die App vorher. */
export function ResumePlan(props: ResumePlanProps) {
  const plans = usePlans();
  const [isAsking, setAsking] = createSignal(false);
  const [isSaving, setSaving] = createSignal(false);
  const [problem, setProblem] = createSignal("");
  const resume = () => {
    setAsking(false);
    setSaving(true);
    void continuePlan(plans, props.planId, (reason) => {
      setProblem(reason);
      setSaving(false);
    });
  };
  return (
    <>
      <Show when={problem()}>
        <p role="alert">{problemText("Nicht fortgesetzt.", problem())}</p>
      </Show>
      <ActionButton
        kind="normal"
        label="Plan fortsetzen"
        isBusy={isSaving()}
        onPress={() =>
          runStep(chooseResumeStep(findRunningPlan(plans.library.content())), {
            ask: () => setAsking(true),
            resume,
          })
        }
      />
      <Show when={isAsking()}>
        <ConfirmDialog
          question="Laufenden Plan beenden?"
          detail="Es läuft schon ein anderer Plan. Er wird beendet und lässt sich später fortsetzen, dieser läuft weiter."
          confirmLabel="Fortsetzen"
          onConfirm={resume}
          onCancel={() => setAsking(false)}
        />
      </Show>
    </>
  );
}
