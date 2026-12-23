export const PHP_API_URL = (
  process.env.NEXT_PUBLIC_PHP_API_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function postPhpApi<T>(path: string, body: object): Promise<T> {
  const response = await fetch(`${PHP_API_URL}/api/v1/${path}`, {
    method: "POST",
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof payload.message === "string"
      ? payload.message
      : "The request could not be completed.";
    throw new Error(message);
  }
  return payload as T;
}
