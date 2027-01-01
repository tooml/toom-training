import "./app.css";
import { BackupContext, BackupGate, createBackup } from "../backup";
import { createPlans, PlansContext } from "../plans";
import { createTraveler, onHistoryChange } from "./browserHistory";
import { connectLibrary } from "./connectLibrary";
import { createNavigation, NavigationContext } from "./navigation";
import { readRoute, syncRoute } from "./routeHistory";
import { Screen } from "./Screen";

export function App() {
  const navigation = createNavigation(readRoute(), createTraveler());
  const backup = createBackup();
  const plans = createPlans(connectLibrary(backup));
  onHistoryChange(() => syncRoute(navigation));
  return (
    <NavigationContext value={navigation}>
      <BackupContext value={backup}>
        <PlansContext value={plans}>
          <BackupGate>
            <Screen />
          </BackupGate>
        </PlansContext>
      </BackupContext>
    </NavigationContext>
  );
}
