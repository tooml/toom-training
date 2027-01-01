import { Show } from "solid-js";
import { ActionButton } from "../../shared";
import { usePlans } from "../plansStore";
import { continueDraft, type DraftLinks } from "./draftActions";

/** Führt zum Entwurf zurück, wenn es einen gibt. */
export function ContinueDraft(props: DraftLinks) {
  const plans = usePlans();
  return (
    <Show when={plans.drafts.read()}>
      <ActionButton
        kind="main"
        label="Entwurf fortsetzen"
        onPress={() => continueDraft(plans, props)}
      />
    </Show>
  );
}
