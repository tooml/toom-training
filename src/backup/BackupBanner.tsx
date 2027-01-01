import { Show } from "solid-js";
import { ActionButton } from "./ActionButton";
import { allowAccess, reopenBackup } from "./backupActions";
import { useBackup } from "./backupStore";
import { bannerView } from "./backupView";

export function BackupBanner() {
  const backup = useBackup();
  const view = () => bannerView(backup.state);
  return (
    <>
      <Show when={view().warning}>
        <p class="backup-warning">{view().warning}</p>
      </Show>
      <Show when={view().reopenLabel}>
        <div class="backup-warning">
          <ActionButton
            kind="normal"
            label={view().reopenLabel}
            onPress={() => reopenBackup(backup)}
          />
        </div>
      </Show>
      <Show when={view().allowLabel}>
        <div class="backup-warning">
          <ActionButton
            kind="normal"
            label={view().allowLabel}
            onPress={() => allowAccess(backup)}
          />
        </div>
      </Show>
    </>
  );
}
