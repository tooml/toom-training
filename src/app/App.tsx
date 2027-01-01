import "./app.css";
import { BackupContext, BackupGate, createBackup } from "../backup";
import { createTraveler, onHistoryChange } from "./browserHistory";
import { createNavigation, NavigationContext } from "./navigation";
import { readRoute, syncRoute } from "./routeHistory";
import { Screen } from "./Screen";

export function App() {
  const navigation = createNavigation(readRoute(), createTraveler());
  const backup = createBackup();
  onHistoryChange(() => syncRoute(navigation));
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
