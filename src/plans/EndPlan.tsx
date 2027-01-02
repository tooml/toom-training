import { createSignal } from "solid-js";
import { ConfirmedAction } from "./ConfirmedAction";
import { endPlan } from "./planActions";
import { usePlans } from "./plansStore";
import { problemText } from "./problemText";

/** Beendet den laufenden Plan nach einer Rückfrage. */
export function EndPlan() {
  const plans = usePlans();
  const [problem, setProblem] = createSignal("");
  return (
    <ConfirmedAction
      label="Plan beenden"
      question="Plan beenden?"
      detail="Er bleibt als abgeschlossen sichtbar und lässt sich später fortsetzen."
      confirmLabel="Beenden"
      problem={problemText("Nicht beendet.", problem())}
      onConfirm={() => endPlan(plans, setProblem)}
    />
  );
}
