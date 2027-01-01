import { Match, Switch } from "solid-js";
import {
  EditorPage,
  EntryPage,
  ImportPage,
  NewTemplatePage,
  PickExercisePage,
  PlanPage,
  StartPlanPage,
  StartValuesPage,
  TemplatePage,
} from "../plans";
import { matches } from "../shared";
import { AreaPage } from "./AreaPage";
import { areas } from "./areas";
import { useNavigation } from "./navigation";
import { NavigationBar } from "./NavigationBar";
import { openPlanId, openTemplateId, openWorkoutIndex, topPageKind } from "./route";
import { closePage, openArea, openDraftEntry, openPage, replacePage } from "./routeHistory";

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
            onOpenEditor={() => openPage(navigation, { kind: "editTemplate" })}
            onOpenEntry={() => openDraftEntry(navigation)}
            onClose={() => closePage(navigation)}
          />
        </Match>
        <Match when={matches(pageKind(), "newTemplate")}>
          <NewTemplatePage
            onCreated={() => replacePage(navigation, { kind: "editTemplate" })}
            onClose={() => closePage(navigation)}
          />
        </Match>
        <Match when={matches(pageKind(), "editTemplate")}>
          <EditorPage
            onPickExercise={(workoutIndex) =>
              openPage(navigation, { kind: "pickExercise", workoutIndex })
            }
            onOpenEntry={() => openPage(navigation, { kind: "editEntry" })}
            onClose={() => closePage(navigation)}
          />
        </Match>
        <Match when={matches(pageKind(), "pickExercise")}>
          <PickExercisePage
            workoutIndex={openWorkoutIndex(navigation.state)}
            onPicked={() => replacePage(navigation, { kind: "editEntry" })}
            onClose={() => closePage(navigation)}
          />
        </Match>
        <Match when={matches(pageKind(), "editEntry")}>
          <EntryPage onClose={() => closePage(navigation)} />
        </Match>
        <Match when={matches(pageKind(), "startPlan")}>
          <StartPlanPage
            templateId={openTemplateId(navigation.state)}
            onClose={() => closePage(navigation)}
          />
        </Match>
        <Match when={matches(pageKind(), "plan")}>
          <PlanPage
            planId={openPlanId(navigation.state)}
            onChangeValues={() =>
              openPage(navigation, {
                kind: "startValues",
                planId: openPlanId(navigation.state),
              })
            }
            onClose={() => closePage(navigation)}
          />
        </Match>
        <Match when={matches(pageKind(), "startValues")}>
          <StartValuesPage
            planId={openPlanId(navigation.state)}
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
