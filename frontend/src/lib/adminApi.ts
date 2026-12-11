const API_BASE = "/api/v1";

export type StaffRole =
  | "administrator"
  | "editor"
  | "volunteer_coordinator"
  | "project_manager";

export interface StaffUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: StaffRole;
  is_active: boolean;
}

function getCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1] ?? "") : "";
}

async function ensureCsrfToken(): Promise<string> {
  let token = getCookie("csrftoken");
  if (!token) {
    await fetch(`${API_BASE}/auth/login/`, {
      method: "GET",
      credentials: "include",
    }).catch(() => {});
    token = getCookie("csrftoken");
  }
  return token;
}

export async function adminFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  const method = (options.method || "GET").toUpperCase();
  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const csrf = await ensureCsrfToken();
    if (csrf) headers.set("X-CSRFToken", csrf);
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      headers,
      credentials: "include",
    });
    const data = (await res.json().catch(() => null)) as T | null;
    if (!res.ok) {
      const detail =
        data && typeof data === "object" && "detail" in data
          ? String((data as Record<string, unknown>).detail)
          : `Request failed (${res.status})`;
      return { ok: false, status: res.status, data, error: detail };
    }
    return { ok: true, status: res.status, data };
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      error: "Cannot reach backend API server.",
    };
  }
}

export const adminApi = {
  login: (username: string, password: string) =>
    adminFetch<StaffUser>("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  logout: () => adminFetch("/auth/logout/", { method: "POST" }),
  me: () => adminFetch<StaffUser>("/auth/me/"),
  dashboard: () =>
    adminFetch<{
      pending_submissions: number;
      pending_volunteer_applications: number;
      open_volunteer_roles: number;
      new_partner_enquiries: number;
      failed_notifications: number;
      published_articles: number;
    }>("/core/admin/dashboard/"),
};
