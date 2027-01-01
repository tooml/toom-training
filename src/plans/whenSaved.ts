export function whenSaved(problem: string, action: () => void): void {
  if (!problem) action();
}
