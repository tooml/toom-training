import { Show } from "solid-js";
import { ActionButton } from "./ActionButton";
import {
  chooseFolder,
  keepAppSnapshot,
  overwriteDamaged,
  skipBackup,
  takeFolderSnapshot,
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
      <Show when={view().isNewer}>
        <p>Im Ordner liegt ein anderer Stand als in der App. Der nicht gewählte wird ersetzt.</p>
        <SnapshotCard title="In der App" time={view().own.time} entry={view().own.entry} />
        <ActionButton
          kind="normal"
          label="Stand der App behalten"
          onPress={() => keepAppSnapshot(backup, questionedSnapshot(backup.current()))}
        />
        <SnapshotCard title="Im Ordner" time={view().other.time} entry={view().other.entry} />
        <ActionButton
          kind="normal"
          label="Stand aus dem Ordner nehmen"
          onPress={() => takeFolderSnapshot(backup, questionedSnapshot(backup.current()))}
        />
      </Show>
      <Show when={view().isDamaged}>
        <p>Die Sicherung im Ordner ist beschädigt und lässt sich nicht lesen.</p>
        <SnapshotCard title="In der App" time={view().own.time} entry={view().own.entry} />
        <ActionButton
          kind="normal"
          label="Mit dem Stand der App ersetzen"
          onPress={() => overwriteDamaged(backup)}
        />
      </Show>
      <ActionButton
        kind="normal"
        label="Anderen Ordner wählen"
        onPress={() => chooseFolder(backup)}
      />
      <ActionButton
        kind="quiet"
        label="Ohne Sicherung weiter"
        onPress={() => skipBackup(backup)}
      />
    </main>
  );
}
