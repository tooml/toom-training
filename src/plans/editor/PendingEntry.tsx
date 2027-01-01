import { ActionButton } from "../../shared";

type PendingEntryProps = {
  readonly name: string;
  readonly onContinue: () => void;
  readonly onDiscard: () => void;
};

/** Steht im Editor, solange es an einer Übung Eingaben gibt, die noch nicht übernommen sind. */
export function PendingEntry(props: PendingEntryProps) {
  return (
    <section class="plans-card pending-entry">
      <p class="plans-strong">{props.name}</p>
      <p>Hier sind Eingaben noch nicht übernommen.</p>
      <ActionButton kind="normal" label="Fortsetzen" onPress={() => props.onContinue()} />
      <ActionButton kind="normal" label="Verwerfen" onPress={() => props.onDiscard()} />
    </section>
  );
}
