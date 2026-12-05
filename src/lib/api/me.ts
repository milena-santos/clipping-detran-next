import { apiRequest } from "@/lib/api/client";

export type MeProfile = {
  username: string;
  email: string;
};

export function getMe() {
  return apiRequest<MeProfile>("/api/v1/auth/me/");
}

export function updateMe(body: { email: string }) {
  return apiRequest<MeProfile>("/api/v1/auth/me/", {
    method: "PATCH",
    body,
  });
}

export function changePassword(body: {
  current_password: string;
  new_password: string;
}) {
  return apiRequest<null>("/api/v1/auth/me/password/", {
    method: "POST",
    body,
  });
}
