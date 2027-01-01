import "./folderTest.css";
import { Show } from "solid-js";
import { ActionButton } from "./ActionButton";
import { readTestFile, writeTestFile } from "./fileActions";
import { allowFolder, chooseFolder, restoreFolder } from "./folderActions";
import { FolderStatus } from "./FolderStatus";
import { useFolderTest } from "./folderTestState";
import { folderView } from "./folderView";
import { NoticeLine } from "./NoticeLine";
import { whenShown } from "./whenShown";

export function FolderTest() {
  const store = useFolderTest();
  const view = () => folderView(store.state);
  whenShown(() => restoreFolder(store));
  return (
    <section class="folder-test">
      <h2 class="folder-test-title">Ordner-Test</h2>
      <Show when={view().isUnsupported}>
        <p>Dieser Browser kann keine Ordner öffnen.</p>
      </Show>
      <Show when={view().folderName}>
        <FolderStatus name={view().folderName} permissionText={view().permissionText} />
      </Show>
      <Show when={view().needsPermission}>
        <ActionButton label="Zugriff erlauben" onPress={() => allowFolder(store)} />
      </Show>
      <Show when={view().canUseFile}>
        <ActionButton label="Testdatei schreiben" onPress={() => writeTestFile(store)} />
        <ActionButton label="Testdatei lesen" onPress={() => readTestFile(store)} />
      </Show>
      <Show when={view().chooseLabel}>
        <ActionButton label={view().chooseLabel} onPress={() => chooseFolder(store)} />
      </Show>
      <NoticeLine
        kind={store.state.notice.kind}
        text={store.state.notice.text}
        detail={store.state.notice.detail}
      />
    </section>
  );
}
