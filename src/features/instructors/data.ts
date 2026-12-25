import "server-only";
import { delay } from "@/lib/delay";
import { serverEnv } from "@/lib/env.server";
import * as instructorsApi from "@/lib/api/instructors";
import type { ApiInstructor } from "@/lib/api/instructors";

/* Admin → Instructors data. Mock by default; real backend when DATA_SOURCE=api. */

export type InstructorStatus = "active" | "pending" | "inactive";
export type ExpertiseTint = "violet" | "blue" | "teal" | "warm" | "rose";

export type AdminInstructor = {
  id: string;
  name: string;
  email: string;
  initials: string;
  expertise: string;
  expertiseTint: ExpertiseTint;
  courses: number;
  enrollments: number;
  rating: number;
  revenue: number;
  status: InstructorStatus;
  joined: string; // ISO date
};

export type InstructorStats = {
  total: number;
  active: number;
  totalCourses: number;
  avgRating: number;
};

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

const TINTS: ExpertiseTint[] = ["violet", "blue", "teal", "warm", "rose"];

/** Deterministic tint from the expertise label, so a given expertise is stable. */
function tintFor(expertise: string): ExpertiseTint {
  let hash = 0;
  for (let i = 0; i < expertise.length; i += 1) {
    hash = (hash * 31 + expertise.charCodeAt(i)) >>> 0;
  }
  return TINTS[hash % TINTS.length]!;
}

function computeStats(items: AdminInstructor[]): InstructorStats {
  return {
    total: items.length,
    active: items.filter((i) => i.status === "active").length,
    totalCourses: items.reduce((n, i) => n + i.courses, 0),
    avgRating: items.length
      ? Math.round((items.reduce((n, i) => n + i.rating, 0) / items.length) * 10) / 10
      : 0,
  };
}

/** Map a backend instructor (user) record into the admin view shape. */
function toAdminInstructor(api: ApiInstructor): AdminInstructor {
  const expertise = api.expertise?.trim() || "General";
  return {
    id: api.id,
    name: api.name,
    email: api.email,
    initials: api.initials?.trim() || initials(api.name),
    expertise,
    expertiseTint: tintFor(expertise),
    courses: api.coursesCount ?? 0,
    enrollments: api.enrollmentsCount ?? 0,
    rating: api.rating ?? 0,
    revenue: api.revenue ?? 0,
    status: api.status ?? "active",
    joined: api.createdAt ?? "",
  };
}

type Seed = [name: string, expertise: string, tint: ExpertiseTint, courses: number, enroll: number, rating: number, revenue: number, status: InstructorStatus, joined: string];

const SEED: Seed[] = [
  ["Mona Hassan", "Management", "violet", 12, 1840, 4.9, 52480, "active", "2025-01-10"],
  ["Ahmed Ali", "Business", "blue", 8, 1260, 4.8, 38720, "active", "2025-02-05"],
  ["Sara Mohamed", "Leadership", "teal", 10, 1972, 4.9, 56900, "active", "2025-02-12"],
  ["Youssef Hamdy", "Marketing", "warm", 7, 1044, 4.7, 29450, "active", "2025-03-01"],
  ["Nour Emad", "Analytics", "rose", 6, 896, 4.6, 24320, "pending", "2025-03-15"],
  ["Omar Soliman", "Project Mgmt", "violet", 9, 1310, 4.8, 41670, "active", "2025-04-02"],
  ["Hend Ibrahim", "Innovation", "teal", 5, 712, 4.7, 18960, "inactive", "2025-04-18"],
  ["Kareem Tarek", "Strategy", "blue", 8, 1205, 4.8, 36140, "active", "2025-05-06"],
  ["Laila Fahmy", "Finance", "warm", 6, 940, 4.6, 27800, "active", "2025-05-20"],
  ["Mostafa Zaki", "Operations", "violet", 7, 1120, 4.7, 31500, "active", "2025-06-03"],
  ["Dina Adel", "HR & People", "rose", 4, 560, 4.5, 14200, "pending", "2025-06-19"],
  ["Hassan Nabil", "Business", "blue", 9, 1480, 4.8, 44300, "active", "2025-07-01"],
  ["Aya Kamal", "Marketing", "warm", 5, 780, 4.6, 21900, "active", "2025-07-15"],
  ["Tarek Sami", "Strategy", "blue", 11, 1650, 4.9, 49800, "active", "2025-08-02"],
  ["Salma Yousry", "Leadership", "teal", 6, 905, 4.7, 26400, "active", "2025-08-21"],
  ["Khaled Fouad", "Analytics", "rose", 8, 1190, 4.8, 34700, "active", "2025-09-04"],
  ["Rana Hossam", "Innovation", "teal", 3, 420, 4.4, 10800, "inactive", "2025-09-18"],
  ["Amr Gamal", "Project Mgmt", "violet", 7, 1065, 4.7, 30200, "active", "2025-10-01"],
  ["Farida Ashraf", "Management", "violet", 6, 870, 4.6, 25100, "pending", "2025-10-16"],
  ["Ziad Mansour", "Finance", "warm", 9, 1395, 4.8, 42600, "active", "2025-11-03"],
  ["Habiba Saeed", "HR & People", "rose", 4, 610, 4.5, 15700, "active", "2025-11-20"],
  ["Sherif Adly", "Operations", "violet", 8, 1220, 4.8, 37400, "active", "2025-12-05"],
  ["Nada Refaat", "Marketing", "warm", 5, 735, 4.6, 20300, "inactive", "2025-12-19"],
  ["Mahmoud Essam", "Business", "blue", 10, 1530, 4.9, 47200, "active", "2026-01-08"],
];

const instructors: AdminInstructor[] = SEED.map(
  ([name, expertise, tint, courses, enroll, rating, revenue, status, joined], i) => {
    const slug = name.toLowerCase().replace(/\s+/g, ".");
    return {
      id: `INS-${2001 + i}`,
      name,
      email: `${slug}@imets.academy`,
      initials: initials(name),
      expertise,
      expertiseTint: tint,
      courses,
      enrollments: enroll,
      rating,
      revenue,
      status,
      joined,
    };
  },
);

const stats: InstructorStats = {
  total: instructors.length,
  active: instructors.filter((i) => i.status === "active").length,
  totalCourses: instructors.reduce((n, i) => n + i.courses, 0),
  avgRating:
    Math.round((instructors.reduce((n, i) => n + i.rating, 0) / instructors.length) * 10) / 10,
};

function syncStats() {
  stats.total = instructors.length;
  stats.active = instructors.filter((i) => i.status === "active").length;
  stats.totalCourses = instructors.reduce((n, i) => n + i.courses, 0);
  stats.avgRating = instructors.length
    ? Math.round((instructors.reduce((n, i) => n + i.rating, 0) / instructors.length) * 10) / 10
    : 0;
}

async function getInstructorsMock(): Promise<{
  items: AdminInstructor[];
  stats: InstructorStats;
}> {
  await delay();
  return structuredClone({ items: instructors, stats });
}

/** Set an instructor's review status (approve → active, reject → inactive). */
async function setInstructorStatusMock(
  id: string,
  status: InstructorStatus,
): Promise<AdminInstructor> {
  await delay();
  const found = instructors.find((i) => i.id === id);
  if (!found) throw new Error(`Instructor not found: ${id}`);
  found.status = status;
  syncStats();
  return structuredClone(found);
}

export async function getInstructors(): Promise<{
  items: AdminInstructor[];
  stats: InstructorStats;
}> {
  if (serverEnv.DATA_SOURCE === "api") {
    const items = (await instructorsApi.listInstructors()).map(toAdminInstructor);
    return { items, stats: computeStats(items) };
  }
  return getInstructorsMock();
}

/** Set an instructor's review status (approve → active, reject → inactive). */
export async function setInstructorStatus(
  id: string,
  status: InstructorStatus,
): Promise<AdminInstructor> {
  if (serverEnv.DATA_SOURCE === "api") {
    return toAdminInstructor(await instructorsApi.setInstructorStatus(id, status));
  }
  return setInstructorStatusMock(id, status);
}
