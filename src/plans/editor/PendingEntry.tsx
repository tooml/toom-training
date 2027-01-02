import { createSignal, Show } from "solid-js";
import { ActionButton, ConfirmDialog } from "../../shared";

type PendingEntryProps = {
  readonly name: string;
  readonly onContinue: () => void;
  readonly onDiscard: () => void;
};

/** Steht im Editor, solange es an einer Übung Eingaben gibt, die noch nicht übernommen sind. */
export function PendingEntry(props: PendingEntryProps) {
  const [isAsking, setAsking] = createSignal(false);
  return (
    <section class="plans-card pending-entry">
      <p class="plans-strong">{props.name}</p>
      <p>Hier sind Eingaben noch nicht übernommen.</p>
      <div class="button-row">
        <ActionButton kind="normal" label="Verwerfen" onPress={() => setAsking(true)} />
        <ActionButton kind="normal" label="Fortsetzen" onPress={() => props.onContinue()} />
      </div>
      <Show when={isAsking()}>
        <ConfirmDialog
          question="Eingaben verwerfen?"
          detail="Was an dieser Übung noch nicht übernommen ist, geht verloren."
          confirmLabel="Verwerfen"
          onConfirm={() => {
            setAsking(false);
            props.onDiscard();
          }}
          onCancel={() => setAsking(false)}
        />
      </Show>
    </section>
  );
}
