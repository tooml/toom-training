import { Show } from "solid-js";
import { ImportPage } from "../plans";
import { matches } from "../shared";
import { AreaPage } from "./AreaPage";
import { areas } from "./areas";
import { useNavigation } from "./navigation";
import { NavigationBar } from "./NavigationBar";
import { topPageKind } from "./route";
import { closePage, openArea } from "./routeHistory";

export function Screen() {
  const navigation = useNavigation();
  const pageKind = () => topPageKind(navigation.state);
  return (
    <div class="screen">
      <Show when={matches(pageKind(), "importTemplate")} fallback={<AreaPage />}>
        <ImportPage onClose={() => closePage(navigation)} />
      </Show>
      <NavigationBar
        areas={areas}
        activeId={navigation.state.areaId}
        onSelect={(id) => openArea(navigation, id)}
      />
    </div>
  );
}
