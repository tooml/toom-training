import "./app.css";
import { createFolderTest, FolderTestContext } from "../backup";
import { readAreaId, syncArea } from "./areaHistory";
import { onHistoryChange } from "./browserHistory";
import { createNavigation, NavigationContext } from "./navigation";
import { Screen } from "./Screen";

export function App() {
  const navigation = createNavigation(readAreaId());
  const folderTest = createFolderTest();
  onHistoryChange(() => syncArea(navigation));
  return (
    <NavigationContext value={navigation}>
      <FolderTestContext value={folderTest}>
        <Screen />
      </FolderTestContext>
    </NavigationContext>
  );
}
