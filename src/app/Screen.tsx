import { Show } from "solid-js";
import { BackupBanner, BackupSection, TestEntry } from "../backup";
import { AreaHeader } from "./AreaHeader";
import { openArea } from "./areaHistory";
import { areas, findArea, isEmptyArea, showsTestEntry, showsVersion } from "./areas";
import { EmptyNote } from "./EmptyNote";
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
        <BackupBanner onOpen={() => openArea(navigation, "more")} />
        <AreaHeader title={area().title} />
        <Show when={isEmptyArea(area().id)}>
          <EmptyNote />
        </Show>
        <Show when={showsTestEntry(area().id)}>
          <TestEntry />
          <BackupSection />
        </Show>
        <Show when={showsVersion(area().id)}>
          <VersionLine version={appVersion} />
        </Show>
      </main>
      <NavigationBar areas={areas} activeId={area().id} onSelect={(id) => openArea(navigation, id)} />
    </div>
  );
}
