import "./app.css";
import { readAreaId, syncArea } from "./areaHistory";
import { onHistoryChange } from "./browserHistory";
import { createNavigation, NavigationContext } from "./navigation";
import { Screen } from "./Screen";

export function App() {
  const navigation = createNavigation(readAreaId());
  onHistoryChange(() => syncArea(navigation));
  return (
    <NavigationContext value={navigation}>
      <Screen />
    </NavigationContext>
  );
}
