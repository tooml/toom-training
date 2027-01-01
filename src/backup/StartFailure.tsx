import { ActionButton } from "./ActionButton";
import { openBackup } from "./backupActions";
import { useBackup } from "./backupStore";
import { NoticeLine } from "./NoticeLine";

export function StartFailure() {
  const backup = useBackup();
  return (
    <main class="backup-screen">
      <h1 class="backup-title">Start nicht möglich</h1>
      <NoticeLine
        text="Die Daten in der App ließen sich nicht laden. Es wurde nichts verändert."
        detail={backup.state.saveError}
      />
      <ActionButton kind="main" label="Erneut versuchen" onPress={() => openBackup(backup)} />
    </main>
  );
}
