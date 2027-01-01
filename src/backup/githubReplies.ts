import type { GithubReply } from "./github";
import type { Problem } from "./problems";
import type { Snapshot } from "./snapshot";

/** Was im Repo liegt. */
export type RemoteFile = {
  readonly condition: "missing" | "damaged" | "tooNew" | "valid";
  readonly snapshot: Snapshot | undefined;
  /** Fassung der Datei bei GitHub, auch wenn sie sich nicht lesen lässt. */
  readonly sha: string | undefined;
};

export function replyProblem(reply: GithubReply): Problem {
  if (reply.status === 0) return "offline";
  if (reply.status === 401) return "token";
  if (reply.status === 429 || reply.status >= 500) return "busy";
  if (reply.status === 403) return reply.isLimited ? "busy" : "forbidden";
  if (reply.status === 404) return "notFound";
  return reply.status >= 200 && reply.status < 300 ? "none" : "failed";
}

/** Nur ein ausdrücklich privates Repo zählt als privat. */
export function privacyProblem(reply: GithubReply): Problem {
  return (reply.body as { private?: unknown } | undefined)?.private === true ? "none" : "public";
}

export function emptyRepoProblem(reply: GithubReply): Problem {
  return reply.status === 409 ? "emptyRepo" : "none";
}

export function repoNameOf(reply: GithubReply): string {
  const name = (reply.body as { full_name?: unknown } | undefined)?.full_name;
  if (typeof name !== "string") {
    throw new Error("GitHub nennt keinen Namen für das Repo");
  }
  return name;
}

/** Das Repo ist schon geprüft. Ein 404 heißt hier also nur, dass es noch keine Sicherung gibt. */
export function acceptMissing(reply: GithubReply): GithubReply {
  return reply.status === 404 ? { ...reply, status: 200, body: undefined } : reply;
}

export function readRemoteFile(reply: GithubReply): RemoteFile {
  const file = reply.body as { sha?: unknown; content?: unknown; encoding?: unknown } | undefined;
  if (!file) return { condition: "missing", snapshot: undefined, sha: undefined };
  if (typeof file.sha !== "string" || typeof file.content !== "string" || file.encoding !== "base64") {
    throw new Error("GitHub liefert die Sicherung in unbekannter Form");
  }
  const sha = file.sha;
  try {
    const bytes = Uint8Array.from(atob(file.content), (char) => char.charCodeAt(0));
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    // Eine leere Datei enthält nichts Schützenswertes und gilt deshalb als fehlend.
    if (!text.trim()) return { condition: "missing", snapshot: undefined, sha };
    const value = JSON.parse(text) as Snapshot | null;
    if (Number(value?.format) > 1) return { condition: "tooNew", snapshot: undefined, sha };
    const isValid =
      value?.format === 1 &&
      typeof value.id === "string" &&
      Number.isInteger(value.revision) &&
      typeof value.savedAt === "string" &&
      typeof value.content?.testEntry === "string";
    return isValid
      ? { condition: "valid", snapshot: value, sha }
      : { condition: "damaged", snapshot: undefined, sha };
  } catch {
    return { condition: "damaged", snapshot: undefined, sha };
  }
}

export function uploadedSha(reply: GithubReply): string {
  const sha = (reply.body as { content?: { sha?: unknown } } | undefined)?.content?.sha;
  if (typeof sha !== "string") {
    throw new Error("GitHub bestätigt die Sicherung nicht");
  }
  return sha;
}
