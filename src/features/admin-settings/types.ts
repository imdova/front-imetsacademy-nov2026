/**
 * Platform settings contract shared by the mock store, the http adapter, the
 * server action and the client UI. Secrets are never sent to the client: the
 * read shape (`PlatformSettings`) replaces each secret with a boolean
 * `<name>Set` flag, and the write shape (`SettingsUpdateInput`) accepts an
 * optional new value (empty/omitted = leave unchanged).
 */

/** Non-secret settings — safe to send to the browser. */
export type NonSecretSettings = {
  // General
  platformName: string;
  tagline: string;
  supportEmail: string;
  contactPhone: string;
  registration: boolean;
  emailVerify: boolean;
  guest: boolean;
  maintenance: boolean;
  defaultLanguage: string;
  defaultCurrency: string;
  defaultTimeZone: string;
  dateFormat: string;
  // Notifications
  notifyNewEnrollment: boolean;
  notifyNewReview: boolean;
  notifyPaymentReceived: boolean;
  notifyWeeklyDigest: boolean;
  // Course settings
  coursesRequireApproval: boolean;
  allowCourseReviews: boolean;
  autoEnrollOnPurchase: boolean;
  defaultCourseLevel: string;
  // Enrollment & access
  allowSelfEnrollment: boolean;
  enrollmentRequiresApproval: boolean;
  dripContent: boolean;
  maxActiveCourses: number;
  // SEO & analytics
  metaTitle: string;
  metaDescription: string;
  googleAnalyticsId: string;
  enableSitemap: boolean;
  // Certificates
  certificatesEnabled: boolean;
  certificateSignatory: string;
  certificateSignatoryTitle: string;
  certificateShowLogo: boolean;
  certificateMinCompletion: number;
  // Localization
  rtlEnabled: boolean;
  autoDetectLanguage: boolean;
  fallbackLanguage: string;
  // Payments & payouts
  commissionPercent: number;
  minPayout: number;
  payoutSchedule: string;
  enableStripe: boolean;
  enablePaypal: boolean;
  enableBankTransfer: boolean;
  // Site & branding
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  accentColor: string;
  footerText: string;
  socialTwitter: string;
  socialLinkedin: string;
  socialFacebook: string;
  socialInstagram: string;
  // Email & SMTP (smtpPassword is a secret — see SECRET_KEYS)
  emailFromName: string;
  emailFromAddress: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  emailWelcomeSubject: string;
  emailWelcomeBody: string;
  emailEnrollmentSubject: string;
  emailEnrollmentBody: string;
  // Integrations (secret keys live in SECRET_KEYS)
  stripePublishableKey: string;
  paypalClientId: string;
  zoomApiKey: string;
  enableRecaptcha: boolean;
  recaptchaSiteKey: string;
  // User & roles
  defaultUserRole: string;
  allowAdminInvites: boolean;
  instructorsCanPublish: boolean;
  requireStrongPasswords: boolean;
  sessionTimeoutMins: number;
  // Backup & maintenance
  autoBackupEnabled: boolean;
  backupFrequency: string;
  backupRetentionDays: number;
  maintenanceMessage: string;
};

/** Secret fields — stored server-side, never returned to the client. */
export const SECRET_KEYS = [
  "smtpPassword",
  "stripeSecretKey",
  "paypalSecret",
  "recaptchaSecretKey",
] as const;

export type SecretKey = (typeof SECRET_KEYS)[number];
export type SettingsSecrets = Record<SecretKey, string>;

/** `smtpPasswordSet`, `stripeSecretKeySet`, … — whether each secret is set. */
export type SecretFlags = { [K in SecretKey as `${K}Set`]: boolean };

/** Full internal shape (server-side store / backend document). */
export type StoredSettings = NonSecretSettings & SettingsSecrets;

/** Read shape returned to the client: non-secret values + secret flags. */
export type PlatformSettings = NonSecretSettings & SecretFlags;

/** Write shape accepted by the action/adapter: non-secret + optional secrets. */
export type SettingsUpdateInput = NonSecretSettings & Partial<SettingsSecrets>;

/** Build the client read shape from the full stored settings (drops secrets). */
export function toPublicSettings(stored: StoredSettings): PlatformSettings {
  const flags = {} as SecretFlags;
  for (const key of SECRET_KEYS) {
    (flags as Record<string, boolean>)[`${key}Set`] = Boolean(stored[key]?.trim());
  }
  const nonSecret = { ...stored } as Partial<StoredSettings>;
  for (const key of SECRET_KEYS) delete nonSecret[key];
  return { ...(nonSecret as NonSecretSettings), ...flags };
}
