import type { GithubRequest } from "./github";

const fileName = "toom-training-sicherung.json";

export function repoRequest(repo: string): GithubRequest {
  return { method: "GET", path: `/repos/${repo}` };
}

/** Ein loser Inhalt ohne Commit. Er zeigt, ob der Token schreiben darf, und ändert nichts. */
export function writeTestRequest(repo: string): GithubRequest {
  return {
    method: "POST",
    path: `/repos/${repo}/git/blobs`,
    body: { content: "Toom Training", encoding: "utf-8" },
  };
}

/** Nur in dieser Form nennt GitHub auch bei Dateien über 1 MB die Fassung, dann ohne Inhalt. */
export function readRequest(repo: string): GithubRequest {
  return {
    method: "GET",
    path: `/repos/${repo}/contents/${fileName}`,
    accept: "application/vnd.github.object+json",
  };
}

/** Liefert den Inhalt einer Fassung bis 100 MB. */
export function blobRequest(repo: string, sha: string): GithubRequest {
  return { method: "GET", path: `/repos/${repo}/git/blobs/${sha}` };
}

/** GitHub ersetzt die Datei nur, wenn sie noch genau die Fassung `sha` hat. */
export function uploadRequest(repo: string, text: string, sha: string | undefined): GithubRequest {
  const bytes = new TextEncoder().encode(text);
  const content = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
  return {
    method: "PUT",
    path: `/repos/${repo}/contents/${fileName}`,
    body: { message: "Sicherung", content, ...(sha ? { sha } : {}) },
  };
}
