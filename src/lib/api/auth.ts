import "server-only";
import { apiFetch, unwrap } from "@/lib/api/client";

/** Auth HTTP adapter (NestJS). Returns the unwrapped session payload. */
export type ApiSession = {
  user: { id: string; name: string; email: string; role: string };
  accessToken: string;
  refreshToken: string;
};

export async function login(body: { email: string; password: string }): Promise<ApiSession> {
  const res = await apiFetch("/auth/login", { method: "POST", body });
  return unwrap<ApiSession>(res);
}

export async function register(body: {
  name: string;
  email: string;
  password: string;
}): Promise<ApiSession> {
  const res = await apiFetch("/auth/register", { method: "POST", body });
  return unwrap<ApiSession>(res);
}

export type ApiMe = { id: string; name: string; email: string; role: string };

/** The currently signed-in user (requires a session cookie). */
export async function me(): Promise<ApiMe> {
  const res = await apiFetch("/auth/me", { auth: true });
  return unwrap<ApiMe>(res);
}

/** Best-effort server-side logout (revokes the refresh token). */
export async function logout(): Promise<void> {
  await apiFetch("/auth/logout", { method: "POST", auth: true });
}
