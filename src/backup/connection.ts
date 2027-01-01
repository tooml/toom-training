import type { Problem } from "./problems";

/** Zugang zum privaten Repo. Liegt getrennt von den Trainingsdaten und nur in der App. */
export type Connection = {
  /** Konto und Name, z. B. "konto/name". */
  readonly repo: string;
  readonly token: string;
};

/** Nimmt auch eine kopierte Adresse des Repos an. */
export function cleanConnection(input: Connection): Connection {
  const repo = input.repo
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "")
    .replace(/\/+$/, "")
    .replace(/\.git$/i, "");
  return { repo, token: input.token.trim() };
}

export function connectionProblem(connection: Connection): Problem {
  if (!/^[a-z\d-]+\/(?!\.{1,2}$)[\w.-]+$/i.test(connection.repo)) return "badRepo";
  if (/^(gh[a-z]_|[a-f\d]{40}$)/.test(connection.token)) return "oldToken";
  return /^github_pat_\w+$/.test(connection.token) ? "none" : "badToken";
}

export function requireConnection(connection: Connection | undefined): Connection {
  if (!connection) {
    throw new Error("Es ist keine Sicherung eingerichtet");
  }
  return connection;
}
