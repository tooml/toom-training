import { Show } from "solid-js";
import { ActionButton } from "./ActionButton";
import { allowAccess, chooseFolder, skipBackup } from "./backupActions";
import { useBackup } from "./backupStore";
import { accessView } from "./backupView";
import { NoticeLine } from "./NoticeLine";

export function AccessScreen() {
  const backup = useBackup();
  const view = () => accessView(backup.state);
  return (
    <main class="backup-screen">
      <h1 class="backup-title">Sicherung</h1>
      <Show when={view().folderName}>
        <p class="backup-folder">{view().folderName}</p>
      </Show>
      <p>{view().text}</p>
      <Show when={view().allowLabel}>
        <ActionButton kind="main" label={view().allowLabel} onPress={() => allowAccess(backup)} />
      </Show>
      <Show
        when={view().isChoiceMain}
        fallback={
          <ActionButton
            kind="normal"
            label={view().chooseLabel}
            onPress={() => chooseFolder(backup)}
          />
        }
      >
        <ActionButton kind="main" label={view().chooseLabel} onPress={() => chooseFolder(backup)} />
      </Show>
      <NoticeLine text={backup.state.notice.text} detail={backup.state.notice.detail} />
      <ActionButton
        kind="quiet"
        label="Ohne Sicherung weiter"
        onPress={() => skipBackup(backup)}
      />
    </main>
  );
}
