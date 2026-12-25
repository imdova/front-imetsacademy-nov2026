import "server-only";
import { delay } from "@/lib/delay";

/* Admin → Settings mock store (UI preview; in-process persistence only). */

export type PlatformSettings = {
  platformName: string;
  tagline: string;
  supportEmail: string;
  contactPhone: string;
  // Platform preferences
  registration: boolean;
  emailVerify: boolean;
  guest: boolean;
  maintenance: boolean;
  // Defaults
  defaultLanguage: string;
  defaultCurrency: string;
  defaultTimeZone: string;
  dateFormat: string;
};

// Mutable in-process store (survives for the server process lifetime only).
let store: PlatformSettings = {
  platformName: "IMETS Academy",
  tagline: "Learn. Lead. Advance.",
  supportEmail: "support@imets.academy",
  contactPhone: "+20 100 123 4567",
  registration: true,
  emailVerify: true,
  guest: true,
  maintenance: false,
  defaultLanguage: "English",
  defaultCurrency: "USD ( $ )",
  defaultTimeZone: "(GMT+02:00) Cairo",
  dateFormat: "Oct 17, 2026",
};

export async function getPlatformSettings(): Promise<PlatformSettings> {
  await delay();
  return { ...store };
}

export async function updatePlatformSettings(
  patch: Partial<PlatformSettings>,
): Promise<PlatformSettings> {
  await delay();
  store = { ...store, ...patch };
  return { ...store };
}
