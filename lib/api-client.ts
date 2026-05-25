// Tiny client-side wrapper around fetch that talks to our `{ data, error }`
// API routes.

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}

async function call<T>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  url: string,
  body?: unknown,
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method,
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body ?? {}),
    });
    const json = (await res.json().catch(() => null)) as ApiResult<T> | null;
    if (!json) return { data: null, error: `Request failed (${res.status})` };
    return json;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Network error.";
    return { data: null, error: msg };
  }
}

export function apiGet<T = unknown>(url: string) {
  return call<T>("GET", url);
}

export function apiPost<T = unknown>(url: string, body?: unknown) {
  return call<T>("POST", url, body ?? {});
}

export function apiPatch<T = unknown>(url: string, body?: unknown) {
  return call<T>("PATCH", url, body ?? {});
}

export function apiDelete<T = unknown>(url: string) {
  return call<T>("DELETE", url);
}
