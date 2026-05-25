// Tiny client-side wrapper around fetch that talks to our `{ data, error }`
// API routes.

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}

export async function apiPost<T = unknown>(
  url: string,
  body: unknown,
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const json = (await res.json().catch(() => null)) as ApiResult<T> | null;
    if (!json) return { data: null, error: `Request failed (${res.status})` };
    return json;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Network error.";
    return { data: null, error: msg };
  }
}
