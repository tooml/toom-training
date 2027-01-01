import { initialImport } from "./importState";
import { createPlansStore, type Library, type Plans } from "./plansStore";

export function createPlans(library: Library): Plans {
  return createPlansStore(initialImport, library);
}
