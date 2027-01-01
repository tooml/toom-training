import { onSettled } from "solid-js";

export function whenShown(action: () => void): void {
  onSettled(() => {
    action();
  });
}

/** Meldet jeden Tipp, nachdem er seine normale Wirkung hatte. */
export function whenTapped(action: () => void): void {
  onSettled(() => {
    document.addEventListener("click", action);
    return () => document.removeEventListener("click", action);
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
