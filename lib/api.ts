export interface ApiError extends Error {
  status: number;
}

export async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      typeof data?.error === "string" ? data.error : `Request failed (${res.status})`
    ) as ApiError;
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export const swrFetcher = <T,>(url: string) => apiFetch<T>(url);
