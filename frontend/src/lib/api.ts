// API_BASE: use relative URLs so Next.js API routes work on Vercel without a separate backend.
// If NEXT_PUBLIC_API_URL is set (e.g. pointing to a Render backend), it overrides this.
export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";
export const WS_BASE = (process.env.NEXT_PUBLIC_WS_URL || (typeof window !== "undefined" ? `ws://${window.location.host}` : "ws://localhost:3000"));

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("growvia_token");
}

export function setToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("growvia_token", token);
}

export function removeToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("growvia_token");
  localStorage.removeItem("growvia_user");
}

export function getUser(): any | null {
  if (typeof window === "undefined") return null;
  const data = localStorage.getItem("growvia_user");
  try {
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function setUser(user: any): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("growvia_user", JSON.stringify(user));
}

export async function fetchApi<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const url = endpoint.startsWith("http") ? endpoint : `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.detail || data.message || `Request failed with status ${res.status}`);
  }

  return data;
}
