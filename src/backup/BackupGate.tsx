import "./backup.css";
import { Match, type ParentProps, Switch } from "solid-js";
import { AccessScreen } from "./AccessScreen";
import { openBackup } from "./backupActions";
import { useBackup } from "./backupStore";
import { visibleScreen } from "./backupView";
import { matches } from "./matches";
import { QuestionScreen } from "./QuestionScreen";
import { StartFailure } from "./StartFailure";
import { whenReturned, whenShown } from "./whenShown";

/** Zeigt die App erst, wenn die Sicherung bereit ist oder bewusst übersprungen wurde. */
export function BackupGate(props: ParentProps) {
  const backup = useBackup();
  const screen = () => visibleScreen(backup.state);
  whenShown(() => openBackup(backup));
  whenReturned(() => openBackup(backup));
  return (
    <Switch>
      <Match when={matches(screen(), "open")}>{props.children}</Match>
      <Match when={matches(screen(), "access")}>
        <AccessScreen />
      </Match>
      <Match when={matches(screen(), "question")}>
        <QuestionScreen />
      </Match>
      <Match when={matches(screen(), "startFailed")}>
        <StartFailure />
      </Match>
    </Switch>
  );
}
