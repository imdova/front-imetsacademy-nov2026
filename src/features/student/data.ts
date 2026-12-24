import "server-only";
import { cache } from "react";
import { delay } from "@/lib/delay";
import { serverEnv } from "@/lib/env.server";
import * as studentApi from "@/lib/api/student";

/* Student portal mock data (UI preview; replaced by the backend later). */

export type StudentProfile = {
  name: string;
  initials: string;
  title: string;
  verified: boolean;
  location: string;
  email: string;
  phone: string;
  education: string;
  languages: string;
  about: string;
  tags: string[];
};

export type LearningStats = {
  enrolled: number;
  completed: number;
  certificates: number;
  learningHours: number;
};

export type AchievementTone = "primary" | "teal" | "accent";
export type Achievement = {
  key: "first-course" | "certificate-hunter" | "active-learner";
  title: string;
  description: string;
  tone: AchievementTone;
};

export type EnrollmentStatus = "in-progress" | "completed" | "not-started";
export type Enrollment = {
  id: string;
  title: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  weeks: number;
  lessons: number;
  progress: number;
  status: EnrollmentStatus;
  nextModule?: string;
  /** Tracked learning minutes (api mode); mock data omits it. */
  minutesSpent?: number;
  /** Course length in hours, used to estimate learning time before tracking exists. */
  hoursCount?: number;
};

export type LearningProgress = {
  percent: number;
  total: number;
  inProgress: number;
  completed: number;
  notStarted: number;
};

export type Recommended = {
  title: string;
  weeks: number;
  level: "Beginner" | "Intermediate" | "Advanced";
  icon: "target" | "chart" | "users";
};

const profile: StudentProfile = {
  name: "Ahmed Mahmoud",
  initials: "AM",
  title: "Business Professional",
  verified: true,
  location: "Cairo, Egypt",
  email: "ahmed.mahmoud@email.com",
  phone: "+20 100 123 4567",
  education: "MBA – Strategic Management (AAST)",
  languages: "Arabic (Native), English (Fluent)",
  about:
    "Business professional with over 10 years of experience in strategic management and digital transformation. Passionate about lifelong learning and building a successful career in the business world.",
  tags: ["MBA Holder", "Strategic Management", "10+ Years Experience"],
};

const stats: LearningStats = { enrolled: 6, completed: 3, certificates: 2, learningHours: 24 };

const achievements: Achievement[] = [
  {
    key: "first-course",
    title: "First Course",
    description: "Completed your first course",
    tone: "primary",
  },
  {
    key: "certificate-hunter",
    title: "Certificate Hunter",
    description: "Earned 2 certificates",
    tone: "teal",
  },
  {
    key: "active-learner",
    title: "Active Learner",
    description: "7 days in a row",
    tone: "accent",
  },
];

const enrollments: Enrollment[] = [
  {
    id: "en_1",
    title: "Strategic Management",
    category: "Business Course",
    level: "Intermediate",
    weeks: 6,
    lessons: 24,
    progress: 60,
    status: "in-progress",
    nextModule: "Module 4 – Strategic Analysis Tools",
  },
  {
    id: "en_2",
    title: "Business Process Management",
    category: "Business Course",
    level: "Beginner",
    weeks: 4,
    lessons: 18,
    progress: 35,
    status: "in-progress",
    nextModule: "Module 3 – Process Mapping (BPMN)",
  },
  {
    id: "en_3",
    title: "Digital Transformation for Business",
    category: "Business Course",
    level: "Intermediate",
    weeks: 5,
    lessons: 20,
    progress: 80,
    status: "in-progress",
    nextModule: "Module 5 – Implementation & Change Management",
  },
  {
    id: "en_4",
    title: "Leadership & Team Management",
    category: "Business Course",
    level: "Intermediate",
    weeks: 4,
    lessons: 16,
    progress: 100,
    status: "completed",
  },
  {
    id: "en_5",
    title: "Project Management Professional (PMP)® Prep",
    category: "Business Course",
    level: "Advanced",
    weeks: 3,
    lessons: 16,
    progress: 100,
    status: "completed",
  },
  {
    id: "en_6",
    title: "Business Analytics Fundamentals",
    category: "Business Course",
    level: "Beginner",
    weeks: 5,
    lessons: 22,
    progress: 0,
    status: "not-started",
  },
];

const recommended: Recommended[] = [
  { title: "Leadership & Team Management", weeks: 4, level: "Intermediate", icon: "target" },
  { title: "Business Analytics", weeks: 5, level: "Beginner", icon: "chart" },
  { title: "Project Management", weeks: 6, level: "Intermediate", icon: "users" },
];

export async function getStudentProfile(): Promise<StudentProfile> {
  if (serverEnv.DATA_SOURCE === "api") return studentApi.getProfile();
  await delay();
  return structuredClone(profile);
}

export async function getLearningStats(): Promise<LearningStats> {
  await delay();
  return structuredClone(stats);
}

export async function getAchievements(): Promise<Achievement[]> {
  await delay();
  return structuredClone(achievements);
}

/** Memoized per request so progress/insights derived from it share one fetch. */
export const getEnrollments = cache(async (): Promise<Enrollment[]> => {
  if (serverEnv.DATA_SOURCE === "api") return studentApi.listEnrollments();
  await delay();
  return structuredClone(enrollments);
});

export async function getRecommended(): Promise<Recommended[]> {
  await delay();
  return structuredClone(recommended);
}

export type LiveSession = {
  id: string;
  title: string;
  date: string;
  time: string;
  joinable: boolean;
  joinUrl?: string;
};

export type LearningInsights = {
  learningTime: string;
  lessonsCompleted: number;
  modulesCompleted: number;
};

const upcomingSessions: LiveSession[] = [
  { id: "ls_1", title: "Strategic Planning Workshop", date: "Tue, Dec 16", time: "7:00 PM (Cairo)", joinable: true },
  { id: "ls_2", title: "Leadership & Team Management", date: "Thu, Dec 18", time: "7:00 PM (Cairo)", joinable: false },
];

const insights: LearningInsights = {
  learningTime: "28h 40m",
  lessonsCompleted: 48,
  modulesCompleted: 6,
};

export async function getUpcomingSessions(): Promise<LiveSession[]> {
  if (serverEnv.DATA_SOURCE === "api") return studentApi.getUpcomingSessions();
  await delay();
  return structuredClone(upcomingSessions);
}

export async function getLearningInsights(): Promise<LearningInsights> {
  if (serverEnv.DATA_SOURCE === "api") {
    const list = await getEnrollments();
    const lessonsCompleted = list.reduce(
      (sum, e) => sum + Math.round((e.lessons * e.progress) / 100),
      0,
    );
    const modulesCompleted = list.filter((e) => e.status === "completed").length;
    // Prefer tracked minutes; fall back to a progress-based estimate until the
    // player reports time for every enrollment.
    const tracked = list.reduce((sum, e) => sum + (e.minutesSpent ?? 0), 0);
    const estimated = list.reduce(
      (sum, e) => sum + Math.round(((e.hoursCount ?? 0) * 60 * e.progress) / 100),
      0,
    );
    const minutes = tracked > 0 ? tracked : estimated;
    const learningTime = `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
    return { learningTime, lessonsCompleted, modulesCompleted };
  }
  await delay();
  return structuredClone(insights);
}

export async function getLearningProgress(): Promise<LearningProgress> {
  const list = await getEnrollments();
  const total = list.length;
  const completed = list.filter((e) => e.status === "completed").length;
  const inProgress = list.filter((e) => e.status === "in-progress").length;
  const notStarted = list.filter((e) => e.status === "not-started").length;
  const percent = total
    ? Math.round(list.reduce((sum, e) => sum + e.progress, 0) / total)
    : 0;
  return { percent, total, inProgress, completed, notStarted };
}
