/** Woran die Sicherung hängt. "none" heißt: alles in Ordnung. */
export type Problem =
  | "none"
  | "offline"
  | "busy"
  | "failed"
  | "token"
  | "forbidden"
  | "notFound"
  | "public"
  | "emptyRepo"
  | "tooNew"
  | "badRepo"
  | "badToken"
  | "oldToken";

export const problemTexts: Readonly<Record<Problem, string>> = {
  none: "",
  offline: "GitHub ist gerade nicht erreichbar. Die App versucht es von selbst wieder.",
  busy: "GitHub ist gerade gestört oder überlastet. Die App versucht es von selbst wieder.",
  failed: "Die Sicherung hat nicht geklappt. Die App versucht es von selbst wieder.",
  token: "Der Token gilt nicht oder nicht mehr. Trage einen neuen ein.",
  forbidden: "Der Token darf in diesem Repo nicht schreiben. Er braucht „Contents: Read and write“.",
  notFound: "Das Repo gibt es nicht, oder der Token hat keinen Zugriff darauf.",
  public: "Das Repo ist öffentlich. Die App lädt deshalb nichts hoch. Stelle es bei GitHub auf privat.",
  emptyRepo: "Das Repo ist noch ganz leer. Lege bei GitHub eine README darin an.",
  tooNew: "Die Sicherung stammt von einer neueren App-Version. Schließe die App ganz und öffne sie neu.",
  badRepo: "Das Repo fehlt oder ist falsch geschrieben. Richtig ist: konto/name",
  badToken: "Das ist kein passender Token. Er beginnt mit „github_pat_“.",
  oldToken: "Dieser Token-Typ kann auf alle Repos zugreifen. Erstelle einen „Fine-grained“ Token.",
};

/** Beim Verbinden wiederholt die App nichts von selbst. */
export const connectProblemTexts: Readonly<Record<Problem, string>> = {
  ...problemTexts,
  offline: "GitHub ist nicht erreichbar. Prüfe dein Internet und versuche es noch einmal.",
  busy: "GitHub ist gerade gestört oder überlastet. Versuche es später noch einmal.",
  failed: "Das Verbinden hat nicht geklappt. Versuche es noch einmal.",
};

/** Ein Problem beendet den Ablauf. Der Name des Fehlers sagt, welches es war. */
export function requireNoProblem(problem: Problem): void {
  if (problem !== "none") {
    throw Object.assign(new Error(problem), { name: problem });
  }
}

export function problemOf(failure: { readonly name: string }): Problem {
  return Object.hasOwn(problemTexts, failure.name) ? (failure.name as Problem) : "failed";
}

/** Vorübergehendes löst sich von selbst, bei allem anderen ist etwas zu tun. */
export function isTemporary(problem: Problem): boolean {
  return problem === "offline" || problem === "busy" || problem === "failed";
}
