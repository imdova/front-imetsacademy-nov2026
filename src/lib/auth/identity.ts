import "server-only";
import { serverEnv } from "@/lib/env.server";
import * as authApi from "@/lib/api/auth";

/** Display identity for the admin shell (header, menus). */
export type AdminIdentity = { name: string; role: string; initials: string };

/** Neutral fallback — used in mock preview and if the session can't be read. */
const FALLBACK: AdminIdentity = { name: "IMETS Admin", role: "Platform Admin", initials: "IA" };

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]![0] ?? "") : "";
  return (first + last || name.slice(0, 2)).toUpperCase();
}

function roleLabel(role: string): string {
  if (role === "admin") return "Platform Admin";
  if (role === "instructor") return "Instructor";
  return role ? role[0]!.toUpperCase() + role.slice(1) : "Member";
}

/**
 * Resolves the signed-in admin's identity for display.
 * Reads the real user from the backend when DATA_SOURCE=api; otherwise (and on
 * any failure) returns a neutral placeholder so the shell still renders.
 */
export async function getAdminIdentity(): Promise<AdminIdentity> {
  if (serverEnv.DATA_SOURCE !== "api") return FALLBACK;
  try {
    const u = await authApi.me();
    return { name: u.name, role: roleLabel(u.role), initials: initialsOf(u.name) };
  } catch {
    return FALLBACK;
  }
}
