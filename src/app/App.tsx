import "./app.css";
import { createNavigation, NavigationContext } from "./navigation";
import { Screen } from "./Screen";

export function App() {
  const navigation = createNavigation("today");
  return (
    <NavigationContext value={navigation}>
      <Screen />
    </NavigationContext>
  );
}
