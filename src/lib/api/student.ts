import "server-only";
import { apiFetch, unwrap } from "@/lib/api/client";
import type {
  Enrollment,
  EnrollmentStatus,
  LiveSession,
  StudentProfile,
} from "@/features/student/data";

/**
 * HTTP adapter (NestJS) for the signed-in student's portal data.
 *
 * Backed by the authenticated endpoints `GET /auth/me` and `GET /enrollments/me`
 * (the latter populates the course). Responses are mapped into the UI's
 * `StudentProfile` / `Enrollment` shapes; callers go through
 * `features/student/data.ts`, which picks this adapter when DATA_SOURCE=api.
 * These reads carry the user's Bearer token and are never cached across users.
 */

type ApiUser = {
  id: string;
  name: string;
  email: string;
  role?: string;
  title?: string;
  phone?: string;
  location?: string;
  education?: string;
  languages?: string;
  about?: string;
  tags?: string[];
  avatarUrl?: string | null;
  verified?: boolean;
  initials?: string;
};

type ApiEnrollmentCourse = {
  id?: string;
  title?: string;
  categorySlug?: string;
  level?: string;
  durationWeeks?: number;
  lessonsCount?: number;
  hoursCount?: number;
};

type ApiEnrollment = {
  id: string;
  courseSlug: string;
  status?: EnrollmentStatus;
  progress?: number;
  minutesSpent?: number;
  currentLessonId?: string | null;
  courseId?: ApiEnrollmentCourse | string | null;
};

type ApiLiveSession = {
  id: string;
  title: string;
  startsAt: string;
  durationMinutes?: number;
  host?: string;
  joinUrl?: string | null;
  courseSlug?: string | null;
  status?: string;
};

const CAIRO = "Africa/Cairo";
const dateFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: CAIRO,
});
const timeFmt = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: CAIRO,
});

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = (parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "");
  return (letters || name.slice(0, 2)).toUpperCase();
}

function prettify(slug: string): string {
  return slug
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function mapLevel(level?: string): Enrollment["level"] {
  const v = (level ?? "").toLowerCase();
  if (v.startsWith("begin")) return "Beginner";
  if (v.startsWith("adv")) return "Advanced";
  return "Intermediate";
}

export async function getProfile(): Promise<StudentProfile> {
  const res = await apiFetch("/auth/me", { auth: true });
  const u = unwrap<ApiUser>(res);
  return {
    name: u.name,
    initials: u.initials || initialsOf(u.name),
    title: u.title || "Student",
    verified: Boolean(u.verified),
    location: u.location ?? "",
    email: u.email,
    phone: u.phone ?? "",
    education: u.education ?? "",
    languages: u.languages ?? "",
    about: u.about ?? "",
    tags: u.tags ?? [],
  };
}

export async function listEnrollments(): Promise<Enrollment[]> {
  const res = await apiFetch("/enrollments/me", { auth: true });
  const list = unwrap<ApiEnrollment[]>(res) ?? [];
  return list.map((e) => {
    const course = e.courseId && typeof e.courseId === "object" ? e.courseId : undefined;
    return {
      id: e.id,
      title: course?.title ?? prettify(e.courseSlug),
      category: prettify(course?.categorySlug ?? "Course"),
      level: mapLevel(course?.level),
      weeks: course?.durationWeeks ?? 0,
      lessons: course?.lessonsCount ?? 0,
      progress: typeof e.progress === "number" ? e.progress : 0,
      status: e.status ?? "not-started",
      minutesSpent: typeof e.minutesSpent === "number" ? e.minutesSpent : 0,
      hoursCount: course?.hoursCount ?? 0,
    };
  });
}

export async function getUpcomingSessions(): Promise<LiveSession[]> {
  const res = await apiFetch("/live-sessions/upcoming?limit=6", { auth: true });
  const list = unwrap<ApiLiveSession[]>(res) ?? [];
  const now = Date.now();
  return list.map((s) => {
    const when = new Date(s.startsAt);
    return {
      id: s.id,
      title: s.title,
      date: dateFmt.format(when),
      time: `${timeFmt.format(when)} (Cairo)`,
      // Joinable once it's within the next 2 hours (or already live).
      joinable: s.status === "live" || when.getTime() - now <= 2 * 60 * 60 * 1000,
      ...(s.joinUrl ? { joinUrl: s.joinUrl } : {}),
    };
  });
}
