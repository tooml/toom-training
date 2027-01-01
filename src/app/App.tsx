import "./app.css";
import { BackupContext, BackupGate, createBackup } from "../backup";
import { readAreaId, syncArea } from "./areaHistory";
import { onHistoryChange } from "./browserHistory";
import { createNavigation, NavigationContext } from "./navigation";
import { Screen } from "./Screen";

export function App() {
  const navigation = createNavigation(readAreaId());
  const backup = createBackup();
  onHistoryChange(() => syncArea(navigation));
  return (
    <NavigationContext value={navigation}>
      <BackupContext value={backup}>
        <BackupGate>
          <Screen />
        </BackupGate>
      </BackupContext>
    </NavigationContext>
  );
}
