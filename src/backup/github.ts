export type GithubRequest = {
  readonly method: "GET" | "POST" | "PUT";
  readonly path: string;
  /** Gewünschte Form der Antwort, wenn die übliche nicht reicht. */
  readonly accept?: string;
  readonly body?: unknown;
};

export type GithubReply = {
  /** 0 heißt: keine Antwort, z. B. ohne Internet. */
  readonly status: number;
  readonly isLimited: boolean;
  readonly body: unknown;
};

/** Der Token steht nur in der Kopfzeile, nie in der Adresse. Fehler kommen als Antwort zurück. */
export async function callGithub(token: string, request: GithubRequest): Promise<GithubReply> {
  try {
    const response = await fetch(`https://api.github.com${request.path}`, {
      method: request.method,
      headers: {
        Accept: request.accept ?? "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2026-03-10",
      },
      body: request.body === undefined ? null : JSON.stringify(request.body),
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(30_000),
    });
    const isLimited =
      response.headers.get("x-ratelimit-remaining") === "0" || response.headers.has("retry-after");
    const text = await response.text();
    return { status: response.status, isLimited, body: text ? JSON.parse(text) : undefined };
  } catch {
    return { status: 0, isLimited: false, body: undefined };
  }
}
