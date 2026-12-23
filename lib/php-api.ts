export const PHP_API_URL = (
  process.env.NEXT_PUBLIC_PHP_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

/**
 * A request the API answered with an error. `status` is 0 when it never
 * answered (offline, CORS, DNS); `errors` holds Laravel's per-field messages
 * on a 422.
 */
export class PhpApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors: Readonly<Record<string, readonly string[]>> = {},
  ) {
    super(message);
    this.name = "PhpApiError";
  }
}

export async function postPhpApi<T>(path: string, body: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${PHP_API_URL}/api/v1/${path}`, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new PhpApiError("We could not reach our server.", 0);
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof payload.message === "string"
      ? payload.message
      : "The request could not be completed.";
    const errors = payload.errors !== null && typeof payload.errors === "object" ? payload.errors : {};
    throw new PhpApiError(message, response.status, errors);
  }
  return payload as T;
}
