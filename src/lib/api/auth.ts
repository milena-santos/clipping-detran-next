import { apiRequest } from "@/lib/api/client";
import { clearToken, readToken } from "@/lib/auth/token";

type LoginResponse = {
  token: string;
};

export function login(username: string, password: string) {
  return apiRequest<LoginResponse>("/api/v1/auth/login/", {
    method: "POST",
    body: { username, password },
    token: null,
  });
}

export async function logout() {
  const token = readToken();
  if (!token) {
    return;
  }
  try {
    await apiRequest<null>("/api/v1/auth/logout/", {
      method: "POST",
    });
  } catch {
    clearToken();
    return;
  }
  clearToken();
}
