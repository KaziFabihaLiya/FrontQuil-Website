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
    await fetch("/api/v1/auth/login/", {
      method: "GET",
      credentials: "include",
    }).catch(() => {});
    token = getCookie("csrftoken");
  }
  return token;
}

export async function postPublicJson(path: string, payload: unknown) {
  const csrf = await ensureCsrfToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (csrf) {
    headers["X-CSRFToken"] = csrf;
  }

  return fetch(path, {
    method: "POST",
    headers,
    credentials: "include",
    body: JSON.stringify(payload),
  });
}
