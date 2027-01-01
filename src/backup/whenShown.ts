import { onSettled } from "solid-js";

export function whenShown(action: () => void): void {
  onSettled(() => {
    action();
  });
}

/** Meldet jede Rückkehr in die App, z. B. nach dem Entsperren des Handys. */
export function whenReturned(action: () => void): void {
  onSettled(() => {
    const listener = () => {
      if (document.visibilityState === "visible") action();
    };
    document.addEventListener("visibilitychange", listener);
    return () => document.removeEventListener("visibilitychange", listener);
  });
}
