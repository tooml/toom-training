import { Show } from "solid-js";
import { ActionButton } from "./ActionButton";
import {
  keepAppSnapshot,
  overwriteDamaged,
  postponeQuestion,
  takeGithubSnapshot,
} from "./backupActions";
import { useBackup } from "./backupStore";
import { questionView } from "./backupView";
import { questionedSnapshot } from "./questionedSnapshot";
import { SnapshotCard } from "./SnapshotCard";

export function QuestionScreen() {
  const backup = useBackup();
  const view = () => questionView(backup.state);
  return (
    <main class="backup-screen">
      <h1 class="backup-title">Welcher Stand gilt?</h1>
      <Show when={view().isOther}>
        <p>Bei GitHub liegt ein anderer Stand als in der App. Beide bleiben dort im Verlauf.</p>
        <SnapshotCard title="In der App" time={view().own.time} entry={view().own.entry} />
        <ActionButton
          kind="normal"
          label="Stand der App behalten"
          onPress={() => keepAppSnapshot(backup, questionedSnapshot(backup.current()))}
        />
        <SnapshotCard title="Bei GitHub" time={view().other.time} entry={view().other.entry} />
        <ActionButton
          kind="normal"
          label="Stand von GitHub nehmen"
          onPress={() => takeGithubSnapshot(backup, questionedSnapshot(backup.current()))}
        />
      </Show>
      <Show when={view().isDamaged}>
        <p>
          Die Sicherung bei GitHub ist beschädigt und lässt sich nicht lesen. Ältere Stände findest
          du dort im Verlauf der Datei.
        </p>
        <SnapshotCard title="In der App" time={view().own.time} entry={view().own.entry} />
        <ActionButton
          kind="normal"
          label="Mit dem Stand der App ersetzen"
          onPress={() => overwriteDamaged(backup)}
        />
      </Show>
      <ActionButton
        kind="quiet"
        label="Später entscheiden"
        onPress={() => postponeQuestion(backup)}
      />
    </main>
  );
}
