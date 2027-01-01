import { onSettled } from "solid-js";

/** Öffnet den Dialog über allem anderen. Die Zurück-Taste schließt ihn dann von selbst. */
export function openWhenShown(findDialog: () => HTMLDialogElement): void {
  onSettled(() => {
    const dialog = findDialog();
    dialog.showModal();
    return () => dialog.close();
  });
}
