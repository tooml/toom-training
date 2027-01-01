import { onSettled } from "solid-js";

export function whenShown(action: () => void): void {
  onSettled(() => {
    action();
  });
}
