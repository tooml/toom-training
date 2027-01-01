import { Show } from "solid-js";
import { ActionButton } from "./ActionButton";
import { useBackup } from "./backupStore";
import { bannerText } from "./backupView";

type BackupBannerProps = {
  readonly onOpen: () => void;
};

export function BackupBanner(props: BackupBannerProps) {
  const backup = useBackup();
  const text = () => bannerText(backup.state);
  return (
    <Show when={text()}>
      <div class="backup-warning">
        <ActionButton kind="normal" label={text()} onPress={() => props.onOpen()} />
      </div>
    </Show>
  );
}
