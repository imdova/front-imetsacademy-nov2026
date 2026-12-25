import "server-only";
import { delay } from "@/lib/delay";
import { serverEnv } from "@/lib/env.server";
import * as learnersApi from "@/lib/api/learners";
import type { ApiLearner } from "@/lib/api/learners";

/* Admin → Students (learners). Mock by default; real backend when DATA_SOURCE=api. */

export type LearnerStatus = "active" | "completed" | "inactive";

export type Learner = {
  id: string;
  name: string;
  email: string;
  initials: string;
  enrollments: number;
  progress: number;
  status: LearnerStatus;
  joined: string; // ISO date
  lastActivity: string;
};

export type LearnerStats = {
  total: number;
  active: number;
  completedCourses: number;
  newThisMonth: number;
};

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

const NAMES = [
  "Sara Mohamed",
  "Ahmed Ali",
  "Mona Hassan",
  "Youssef Hamdy",
  "Nour Emad",
  "Omar Soliman",
  "Hend Ibrahim",
  "Kareem Tarek",
  "Laila Fahmy",
  "Mostafa Zaki",
  "Dina Adel",
  "Hassan Nabil",
  "Aya Kamal",
  "Tarek Sami",
  "Salma Yousry",
  "Khaled Fouad",
  "Rana Hossam",
  "Amr Gamal",
  "Farida Ashraf",
  "Ziad Mansour",
  "Habiba Saeed",
  "Sherif Adly",
  "Nada Refaat",
  "Mahmoud Essam",
];

const STATUSES: LearnerStatus[] = [
  "active",
  "active",
  "completed",
  "active",
  "inactive",
  "active",
  "completed",
  "active",
];
const PROGRESS = [80, 65, 100, 40, 25, 90, 100, 70, 55, 100, 35, 85, 60, 100, 45, 95, 30, 75, 100, 50, 68, 20, 100, 82];
const ENROLL = [6, 4, 3, 5, 2, 7, 4, 3, 5, 8, 2, 6, 4, 9, 3, 7, 2, 5, 4, 3, 6, 2, 5, 4];
const ACTIVITY = [
  "2 hours ago",
  "5 hours ago",
  "1 day ago",
  "2 days ago",
  "5 days ago",
  "6 hours ago",
  "3 days ago",
  "1 day ago",
];

function joinedDate(i: number): string {
  // Spread joins backward from Nov 1, 2026
  const base = new Date("2026-11-01T00:00:00Z").getTime();
  const d = new Date(base - i * 3 * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

const learners: Learner[] = NAMES.map((name, i) => {
  const first = name.split(" ")[0]!.toLowerCase();
  const last = name.split(" ")[1]!.toLowerCase();
  const progress = PROGRESS[i % PROGRESS.length]!;
  const status: LearnerStatus =
    progress === 100 ? "completed" : (STATUSES[i % STATUSES.length] ?? "active");
  return {
    id: `ST-${10451 + i}`,
    name,
    email: `${first}.${last}@example.com`,
    initials: initials(name),
    enrollments: ENROLL[i % ENROLL.length]!,
    progress,
    status,
    joined: joinedDate(i),
    lastActivity: ACTIVITY[i % ACTIVITY.length]!,
  };
});

const stats: LearnerStats = {
  total: learners.length,
  active: learners.filter((l) => l.status === "active").length,
  completedCourses: learners
    .filter((l) => l.status === "completed")
    .reduce((n, l) => n + l.enrollments, 0),
  newThisMonth: (() => {
    // Count learners who joined in the most recent month present in the data.
    const latest = learners.reduce((m, l) => Math.max(m, new Date(l.joined).getTime()), 0);
    const ref = new Date(latest);
    return learners.filter((l) => {
      const j = new Date(l.joined);
      return j.getUTCFullYear() === ref.getUTCFullYear() && j.getUTCMonth() === ref.getUTCMonth();
    }).length;
  })(),
};

/** Humanize an ISO timestamp into a relative "x ago" label. */
function relativeTime(iso: string | null): string {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const secs = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (secs < 60) return "just now";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.round(days / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

function toLearner(api: ApiLearner): Learner {
  return {
    id: api.id,
    name: api.name,
    email: api.email,
    initials: initials(api.name),
    enrollments: api.enrollments,
    progress: api.progress,
    status: api.status,
    joined: api.joined ? api.joined.slice(0, 10) : "",
    lastActivity: relativeTime(api.lastActivityAt),
  };
}

function computeStats(items: Learner[]): LearnerStats {
  const latest = items.reduce((m, l) => Math.max(m, new Date(l.joined).getTime() || 0), 0);
  const ref = latest ? new Date(latest) : null;
  return {
    total: items.length,
    active: items.filter((l) => l.status === "active").length,
    completedCourses: items
      .filter((l) => l.status === "completed")
      .reduce((n, l) => n + l.enrollments, 0),
    newThisMonth: ref
      ? items.filter((l) => {
          const j = new Date(l.joined);
          return (
            j.getUTCFullYear() === ref.getUTCFullYear() && j.getUTCMonth() === ref.getUTCMonth()
          );
        }).length
      : 0,
  };
}

export async function getLearners(): Promise<{ items: Learner[]; stats: LearnerStats }> {
  if (serverEnv.DATA_SOURCE === "api") {
    const items = (await learnersApi.listLearners()).map(toLearner);
    return { items, stats: computeStats(items) };
  }
  await delay();
  return structuredClone({ items: learners, stats });
}
