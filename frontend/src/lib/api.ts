"use client";

export function getAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = typeof window !== "undefined" ? localStorage.getItem("siki_token") : null;
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function apiFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const headers = getAuthHeaders((init.headers as Record<string, string>) || {});
  const res = await fetch(url, { ...init, headers });
  if (res.status === 401 && typeof window !== "undefined") {
    localStorage.removeItem("siki_user");
    localStorage.removeItem("siki_token");
  }
  return res;
}
