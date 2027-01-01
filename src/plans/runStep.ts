/** Führt die Aktion aus, die zum Schritt gehört. */
export function runStep<Step extends string>(
  step: Step,
  actions: Readonly<Record<Step, () => void>>,
): void {
  actions[step]();
}
