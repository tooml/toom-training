import { Match, Switch } from "solid-js";
import { ImportPage, TemplatePage } from "../plans";
import { matches } from "../shared";
import { AreaPage } from "./AreaPage";
import { areas } from "./areas";
import { useNavigation } from "./navigation";
import { NavigationBar } from "./NavigationBar";
import { openTemplateId, topPageKind } from "./route";
import { closePage, openArea } from "./routeHistory";

export function Screen() {
  const navigation = useNavigation();
  const pageKind = () => topPageKind(navigation.state);
  return (
    <div class="screen">
      <Switch fallback={<AreaPage />}>
        <Match when={matches(pageKind(), "importTemplate")}>
          <ImportPage onClose={() => closePage(navigation)} />
        </Match>
        <Match when={matches(pageKind(), "template")}>
          <TemplatePage
            templateId={openTemplateId(navigation.state)}
            onClose={() => closePage(navigation)}
          />
        </Match>
      </Switch>
      <NavigationBar
        areas={areas}
        activeId={navigation.state.areaId}
        onSelect={(id) => openArea(navigation, id)}
      />
    </div>
  );
}
