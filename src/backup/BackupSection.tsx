import { Show } from "solid-js";
import { ActionButton } from "./ActionButton";
import { reopenQuestion } from "./backupActions";
import { useBackup } from "./backupStore";
import { saveStatusText, sectionView } from "./backupView";
import { ConnectForm } from "./ConnectForm";
import { connect, disconnect } from "./connecting";
import { syncWithGithub } from "./syncing";

/** Einrichten und Zustand der Sicherung, unter Mehr. */
export function BackupSection() {
  const backup = useBackup();
  const view = () => sectionView(backup.state, saveStatusText(backup.state));
  return (
    <section class="backup-section">
      <h2 class="backup-heading">Sicherung</h2>
      <Show
        when={view().isConnected}
        fallback={<p>Die App sichert deine Daten in ein privates GitHub-Repo, das nur dir gehört.</p>}
      >
        <p class="backup-strong">{view().repo}</p>
        <p class="backup-muted">{view().lastBackup}</p>
      </Show>
      <p class="backup-muted" role="status">
        {view().saveStatus}
      </p>
      <Show when={view().problem}>
        <p role="status">{view().problem}</p>
      </Show>
      <Show when={view().needsInput}>
        <ConnectForm
          repo={view().enteredRepo}
          label={view().connectLabel}
          problem={view().connectProblem}
          isBusy={view().isConnecting}
          onRepoChange={(enteredRepo) => backup.update({ enteredRepo })}
          onConnect={(input) => connect(backup, input)}
        />
      </Show>
      <Show when={view().canAnswer}>
        <ActionButton kind="main" label="Stand auswählen" onPress={() => reopenQuestion(backup)} />
      </Show>
      <Show when={view().canRetry}>
        <ActionButton
          kind="normal"
          label="Erneut versuchen"
          onPress={() => syncWithGithub(backup)}
        />
      </Show>
      <Show when={view().isConnected}>
        <ActionButton kind="quiet" label="Verbindung trennen" onPress={() => disconnect(backup)} />
      </Show>
    </section>
  );
}
