"use server";

import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { updatePlatformSettings } from "@/features/admin-settings/data";
import { routes } from "@/config/routes";
import { logger } from "@/lib/logger";

export type SettingsActionResult = { ok: true } | { ok: false; error: string };

const hex = z
  .string()
  .trim()
  .regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Use a hex color like #1b2fd9");
const url = z.union([z.literal(""), z.url("Enter a valid URL")]);

const settingsSchema = z.object({
  // General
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
  // Site & branding
  logoUrl: url,
  faviconUrl: url,
  primaryColor: hex,
  accentColor: hex,
  footerText: z.string().trim().max(200),
  socialTwitter: url,
  socialLinkedin: url,
  socialFacebook: url,
  socialInstagram: url,
  // Email & SMTP
  emailFromName: z.string().trim().max(80),
  emailFromAddress: z.union([z.literal(""), z.email("Enter a valid email.")]),
  smtpHost: z.string().trim().max(120),
  smtpPort: z.number().int().min(0).max(65535),
  smtpUser: z.string().trim().max(120),
  emailWelcomeSubject: z.string().trim().max(160),
  emailWelcomeBody: z.string().trim().max(2000),
  emailEnrollmentSubject: z.string().trim().max(160),
  emailEnrollmentBody: z.string().trim().max(2000),
  // Integrations
  stripePublishableKey: z.string().trim().max(200),
  paypalClientId: z.string().trim().max(200),
  zoomApiKey: z.string().trim().max(200),
  enableRecaptcha: z.boolean(),
  recaptchaSiteKey: z.string().trim().max(200),
  // User & roles
  defaultUserRole: z.string().trim().min(1),
  allowAdminInvites: z.boolean(),
  instructorsCanPublish: z.boolean(),
  requireStrongPasswords: z.boolean(),
  sessionTimeoutMins: z.number().int().min(5).max(43200),
  // Backup & maintenance
  autoBackupEnabled: z.boolean(),
  backupFrequency: z.string().trim().min(1),
  backupRetentionDays: z.number().int().min(1).max(3650),
  maintenanceMessage: z.string().trim().max(500),
  // Secrets (optional — empty/absent leaves the stored value unchanged)
  smtpPassword: z.string().max(400).optional(),
  stripeSecretKey: z.string().max(400).optional(),
  paypalSecret: z.string().max(400).optional(),
  recaptchaSecretKey: z.string().max(400).optional(),
});

/** Persist platform settings (all sections). */
export async function updatePlatformSettingsAction(
  input: unknown,
): Promise<SettingsActionResult> {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid settings." };
  }
  try {
    await updatePlatformSettings(parsed.data);
    revalidatePath(routes.admin.settings);
    updateTag("settings");
    logger.info("Platform settings updated");
    return { ok: true };
  } catch (error) {
    logger.error("Update platform settings failed", error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
