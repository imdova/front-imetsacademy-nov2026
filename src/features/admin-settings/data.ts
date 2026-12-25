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
  maxActiveCourses: number; // 0 = unlimited
  // SEO & analytics
  metaTitle: string;
  metaDescription: string;
  googleAnalyticsId: string;
  enableSitemap: boolean;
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
  notifyNewEnrollment: true,
  notifyNewReview: true,
  notifyPaymentReceived: true,
  notifyWeeklyDigest: false,
  coursesRequireApproval: true,
  allowCourseReviews: true,
  autoEnrollOnPurchase: true,
  defaultCourseLevel: "Beginner",
  allowSelfEnrollment: true,
  enrollmentRequiresApproval: false,
  dripContent: false,
  maxActiveCourses: 0,
  metaTitle: "IMETS Academy — Professional Business & Leadership Courses",
  metaDescription:
    "Advance your career with expert-led business, management, and leadership courses from IMETS Academy.",
  googleAnalyticsId: "",
  enableSitemap: true,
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
