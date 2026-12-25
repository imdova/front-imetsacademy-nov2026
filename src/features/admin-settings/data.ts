import "server-only";
import { delay } from "@/lib/delay";
import { serverEnv } from "@/lib/env.server";
import * as settingsApi from "@/lib/api/settings";
import {
  SECRET_KEYS,
  toPublicSettings,
  type PlatformSettings,
  type SettingsUpdateInput,
  type StoredSettings,
} from "@/features/admin-settings/types";

export type { PlatformSettings, SettingsUpdateInput } from "@/features/admin-settings/types";

/* Admin → Settings mock store (UI preview; in-process persistence only). */

// Mutable in-process store (survives for the server process lifetime only).
let store: StoredSettings = {
  // General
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
  // Notifications
  notifyNewEnrollment: true,
  notifyNewReview: true,
  notifyPaymentReceived: true,
  notifyWeeklyDigest: false,
  // Course settings
  coursesRequireApproval: true,
  allowCourseReviews: true,
  autoEnrollOnPurchase: true,
  defaultCourseLevel: "Beginner",
  // Enrollment & access
  allowSelfEnrollment: true,
  enrollmentRequiresApproval: false,
  dripContent: false,
  maxActiveCourses: 0,
  // SEO & analytics
  metaTitle: "IMETS Academy — Professional Business & Leadership Courses",
  metaDescription:
    "Advance your career with expert-led business, management, and leadership courses from IMETS Academy.",
  googleAnalyticsId: "",
  enableSitemap: true,
  // Certificates
  certificatesEnabled: true,
  certificateSignatory: "IMETS Academy",
  certificateSignatoryTitle: "Program Director",
  certificateShowLogo: true,
  certificateMinCompletion: 100,
  // Localization
  rtlEnabled: true,
  autoDetectLanguage: true,
  fallbackLanguage: "English",
  // Payments & payouts
  commissionPercent: 20,
  minPayout: 50,
  payoutSchedule: "Monthly",
  enableStripe: true,
  enablePaypal: true,
  enableBankTransfer: false,
  // Site & branding
  logoUrl: "",
  faviconUrl: "",
  primaryColor: "#1b2fd9",
  accentColor: "#d4a537",
  footerText: "© IMETS Academy. All rights reserved.",
  socialTwitter: "",
  socialLinkedin: "",
  socialFacebook: "",
  socialInstagram: "",
  // Email & SMTP
  emailFromName: "IMETS Academy",
  emailFromAddress: "no-reply@imets.academy",
  smtpHost: "",
  smtpPort: 587,
  smtpUser: "",
  emailWelcomeSubject: "Welcome to IMETS Academy 🎓",
  emailWelcomeBody: "Hi {{name}},\n\nWelcome aboard! Your account is ready — start exploring courses today.",
  emailEnrollmentSubject: "You're enrolled in {{course}}",
  emailEnrollmentBody: "Hi {{name}},\n\nYou've successfully enrolled in {{course}}. Happy learning!",
  // Integrations
  stripePublishableKey: "",
  paypalClientId: "",
  zoomApiKey: "",
  enableRecaptcha: false,
  recaptchaSiteKey: "",
  // User & roles
  defaultUserRole: "Student",
  allowAdminInvites: true,
  instructorsCanPublish: false,
  requireStrongPasswords: true,
  sessionTimeoutMins: 120,
  // Backup & maintenance
  autoBackupEnabled: true,
  backupFrequency: "Daily",
  backupRetentionDays: 30,
  maintenanceMessage: "We'll be back shortly. IMETS Academy is undergoing scheduled maintenance.",
  // Secrets (write-only; never returned to the client)
  smtpPassword: "",
  stripeSecretKey: "",
  paypalSecret: "",
  recaptchaSecretKey: "",
};

async function getMock(): Promise<PlatformSettings> {
  await delay();
  return toPublicSettings(store);
}

async function updateMock(patch: SettingsUpdateInput): Promise<PlatformSettings> {
  await delay();
  const next: StoredSettings = { ...store, ...patch } as StoredSettings;
  // Empty/absent secret → keep the existing stored value (write-only semantics).
  for (const key of SECRET_KEYS) {
    const incoming = patch[key];
    next[key] = incoming && incoming.trim() ? incoming : store[key];
  }
  store = next;
  return toPublicSettings(store);
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  if (serverEnv.DATA_SOURCE === "api") return settingsApi.getSettings();
  return getMock();
}

export async function updatePlatformSettings(
  patch: SettingsUpdateInput,
): Promise<PlatformSettings> {
  if (serverEnv.DATA_SOURCE === "api") return settingsApi.updateSettings(patch);
  return updateMock(patch);
}
