"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { updatePlatformSettings, type PlatformSettings } from "@/features/admin-settings/data";
import { routes } from "@/config/routes";
import { logger } from "@/lib/logger";

export type SettingsActionResult =
  | { ok: true }
  | { ok: false; error: string };

const settingsPatchSchema = z.object({
  platformName: z.string().trim().min(1, "Platform name is required.").max(80),
  tagline: z.string().trim().max(120),
  supportEmail: z.string().trim().email("Enter a valid support email."),
  contactPhone: z.string().trim().max(40),
  registration: z.boolean(),
  emailVerify: z.boolean(),
  guest: z.boolean(),
  maintenance: z.boolean(),
  defaultLanguage: z.string().trim().min(1),
  defaultCurrency: z.string().trim().min(1),
  defaultTimeZone: z.string().trim().min(1),
  dateFormat: z.string().trim().min(1),
  // Notifications
  notifyNewEnrollment: z.boolean(),
  notifyNewReview: z.boolean(),
  notifyPaymentReceived: z.boolean(),
  notifyWeeklyDigest: z.boolean(),
  // Course settings
  coursesRequireApproval: z.boolean(),
  allowCourseReviews: z.boolean(),
  autoEnrollOnPurchase: z.boolean(),
  defaultCourseLevel: z.string().trim().min(1),
  // Enrollment & access
  allowSelfEnrollment: z.boolean(),
  enrollmentRequiresApproval: z.boolean(),
  dripContent: z.boolean(),
  maxActiveCourses: z.number().int().min(0).max(999),
  // SEO & analytics
  metaTitle: z.string().trim().max(160),
  metaDescription: z.string().trim().max(320),
  googleAnalyticsId: z.string().trim().max(40),
  enableSitemap: z.boolean(),
  // Certificates
  certificatesEnabled: z.boolean(),
  certificateSignatory: z.string().trim().max(80),
  certificateSignatoryTitle: z.string().trim().max(80),
  certificateShowLogo: z.boolean(),
  certificateMinCompletion: z.number().int().min(0).max(100),
  // Localization
  rtlEnabled: z.boolean(),
  autoDetectLanguage: z.boolean(),
  fallbackLanguage: z.string().trim().min(1),
  // Payments & payouts
  commissionPercent: z.number().int().min(0).max(100),
  minPayout: z.number().min(0).max(100000),
  payoutSchedule: z.string().trim().min(1),
  enableStripe: z.boolean(),
  enablePaypal: z.boolean(),
  enableBankTransfer: z.boolean(),
});

/** Persist the general platform settings. */
export async function updatePlatformSettingsAction(
  input: PlatformSettings,
): Promise<SettingsActionResult> {
  const parsed = settingsPatchSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid settings." };
  }
  try {
    await updatePlatformSettings(parsed.data);
    revalidatePath(routes.admin.settings);
    logger.info("Platform settings updated");
    return { ok: true };
  } catch (error) {
    logger.error("Update platform settings failed", error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
