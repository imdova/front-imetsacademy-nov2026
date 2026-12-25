import "server-only";
import { apiFetch, unwrap } from "@/lib/api/client";
import type { PlatformSettings, SettingsUpdateInput } from "@/features/admin-settings/types";

/**
 * Platform settings http adapter (DATA_SOURCE=api). Talks to the NestJS
 * `GET/PATCH /settings` endpoints. The backend never returns secret values —
 * only `<name>Set` flags — so the response already matches PlatformSettings.
 */

export async function getSettings(): Promise<PlatformSettings> {
  const res = await apiFetch("/settings", { auth: true, next: { tags: ["settings"] } });
  return unwrap<PlatformSettings>(res);
}

export async function updateSettings(
  patch: SettingsUpdateInput,
): Promise<PlatformSettings> {
  const res = await apiFetch("/settings", { method: "PATCH", body: patch, auth: true });
  return unwrap<PlatformSettings>(res);
}
