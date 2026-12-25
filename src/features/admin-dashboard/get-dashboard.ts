import "server-only";
import { getAdminCourses, getCategories } from "@/lib/dal/courses";
import { getLearners } from "@/features/learners/data";
import { getInstructors } from "@/features/instructors/data";
import { getAdminPayments } from "@/features/payments-admin/data";
import { STATUS_LABEL, type LeadStatus } from "@/features/crm/data";
import { getLeads } from "@/features/crm/dal";

/**
 * Aggregates the admin dashboard from the same sources the detail pages use, so
 * every figure here reconciles with the page it links to. Numbers are DERIVED
 * from the loaded data (no hardcoded KPIs); with DATA_SOURCE=api the course
 * figures come from the live backend, the rest from the seeded admin datasets.
 */
export type RecentTxn = {
  id: string;
  name: string;
  initials: string;
  course: string;
  amount: number;
  status: "successful" | "pending" | "refunded";
  date: string;
};

export type RecentLead = {
  id: string;
  name: string;
  initials: string;
  interestedIn: string;
  status: LeadStatus;
  statusLabel: string;
  score: number;
  updated: string;
};

export type DashboardData = {
  revenue: number;
  paidCount: number;
  pendingAmount: number;
  refundCount: number;
  learnersTotal: number;
  learnersActive: number;
  coursesTotal: number;
  coursesPublished: number;
  coursesScheduled: number;
  coursesDraft: number;
  coursesArchived: number;
  categoriesTotal: number;
  instructorsTotal: number;
  instructorsPending: number;
  leadsTotal: number;
  leadsNew: number;
  revenueTrend: { label: string; value: number }[];
  recentTransactions: RecentTxn[];
  recentLeads: RecentLead[];
};

export async function getDashboard(): Promise<DashboardData> {
  const [courses, categories, learners, instructors, payments, LEADS] = await Promise.all([
    getAdminCourses({ pageSize: 48 }),
    getCategories(),
    getLearners(),
    getInstructors(),
    getAdminPayments(),
    getLeads(),
  ]);

  const txns = payments.transactions;
  const revenue = txns
    .filter((t) => t.status === "successful")
    .reduce((sum, t) => sum + t.amount, 0);
  const pendingAmount = txns
    .filter((t) => t.status === "pending")
    .reduce((sum, t) => sum + t.amount, 0);

  const recentTransactions: RecentTxn[] = [...txns]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)
    .map((t) => ({
      id: t.id,
      name: t.student.name,
      initials: t.student.initials,
      course: t.course,
      amount: t.amount,
      status: t.status,
      date: t.date,
    }));

  const recentLeads: RecentLead[] = [...LEADS]
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .slice(0, 5)
    .map((l) => ({
      id: l.id,
      name: l.name,
      initials: l.initials,
      interestedIn: l.interestedIn,
      status: l.status,
      statusLabel: STATUS_LABEL[l.status],
      score: l.score,
      updated: l.updated,
    }));

  const byStatus = (s: string) => courses.items.filter((c) => c.status === s).length;

  return {
    revenue,
    paidCount: txns.filter((t) => t.status === "successful").length,
    pendingAmount,
    refundCount: txns.filter((t) => t.status === "refunded").length,
    learnersTotal: learners.items.length,
    learnersActive: learners.items.filter((l) => l.status === "active").length,
    coursesTotal: courses.total,
    coursesPublished: byStatus("published"),
    coursesScheduled: byStatus("scheduled"),
    coursesDraft: byStatus("draft"),
    coursesArchived: byStatus("archived"),
    categoriesTotal: categories.length,
    instructorsTotal: instructors.items.length,
    instructorsPending: instructors.items.filter((i) => i.status === "pending").length,
    leadsTotal: LEADS.length,
    leadsNew: LEADS.filter((l) => l.status === "new").length,
    revenueTrend: payments.revenueTrend,
    recentTransactions,
    recentLeads,
  };
}
