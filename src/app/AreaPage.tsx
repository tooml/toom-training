import { Show } from "solid-js";
import { BackupBanner, BackupSection } from "../backup";
import { PlansArea } from "../plans";
import { AreaHeader } from "../shared";
import { areas, findArea, isEmptyArea, showsBackup, showsPlans, showsVersion } from "./areas";
import { EmptyNote } from "./EmptyNote";
import { useNavigation } from "./navigation";
import { openArea, openDraftEntry, openPage } from "./routeHistory";
import { appVersion } from "./version";
import { VersionLine } from "./VersionLine";

/** Ein Bereich der Leiste mit seinem Inhalt. */
export function AreaPage() {
  const navigation = useNavigation();
  const area = () => findArea(areas, navigation.state.areaId);
  return (
    <main class="area">
      <BackupBanner onOpen={() => openArea(navigation, "more")} />
      <AreaHeader title={area().title} />
      <Show when={isEmptyArea(area().id)}>
        <EmptyNote />
      </Show>
      <Show when={showsPlans(area().id)}>
        <PlansArea
          onImport={() => openPage(navigation, { kind: "importTemplate" })}
          onNew={() => openPage(navigation, { kind: "newTemplate" })}
          onOpenEditor={() => openPage(navigation, { kind: "editTemplate" })}
          onOpenEntry={() => openDraftEntry(navigation)}
          onOpenTemplate={(templateId) => openPage(navigation, { kind: "template", templateId })}
          onStartTemplate={(templateId) =>
            openPage(navigation, { kind: "startPlan", templateId })
          }
          onOpenPlan={(planId) => openPage(navigation, { kind: "plan", planId })}
        />
      </Show>
      <Show when={showsBackup(area().id)}>
        <BackupSection />
      </Show>
      <Show when={showsVersion(area().id)}>
        <VersionLine version={appVersion} />
      </Show>
    </main>
  );
}
