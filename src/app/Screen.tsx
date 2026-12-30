import { Show } from "solid-js";
import { AreaHeader } from "./AreaHeader";
import { areas, findArea, showsVersion } from "./areas";
import { useNavigation } from "./navigation";
import { NavigationBar } from "./NavigationBar";
import { appVersion } from "./version";
import { VersionLine } from "./VersionLine";

export function Screen() {
  const navigation = useNavigation();
  const area = () => findArea(areas, navigation.state.areaId);
  return (
    <div class="screen">
      <main class="area">
        <AreaHeader title={area().title} />
        <Show when={showsVersion(area().id)}>
          <VersionLine version={appVersion} />
        </Show>
      </main>
      <NavigationBar areas={areas} activeId={area().id} onSelect={navigation.open} />
    </div>
  );
}
