import "server-only";
import { getAdminCourses, getCategories } from "@/lib/dal/courses";
import { getLearners } from "@/features/learners/data";
import { getInstructors } from "@/features/instructors/data";
import {
  getAdminPayments,
  type PaymentMethodKind,
  type TxnStatus,
} from "@/features/payments-admin/data";
import { STATUS_LABEL, type LeadStatus } from "@/features/crm/data";
import { getLeads } from "@/features/crm/dal";

/**
 * Aggregates the admin reports from the same seeded/live sources the detail
 * pages use. Every figure is DERIVED from the loaded data — no hardcoded KPIs,
 * trends, or percentages. "Collected revenue" is the sum of successful
 * transactions (real money); "enrollments" is the real engagement metric, kept
 * separate from catalog list prices so the two are never conflated.
 */

export type CategoryRow = {
  slug: string;
  name: string;
  courses: number;
  enrollments: number;
};

export type TopCourseRow = {
  slug: string;
  title: string;
  category: string;
  enrolled: number;
  price: number;
  status: string;
};

export type MethodRow = { key: PaymentMethodKind; label: string; count: number; amount: number };
export type StatusRow = { key: TxnStatus; label: string; count: number; amount: number };
export type StageRow = { key: LeadStatus; label: string; count: number };

export type ReportsData = {
  // Money (collected — successful transactions only)
  collectedRevenue: number;
  paidCount: number;
  pendingAmount: number;
  refundCount: number;
  txnCount: number;
  avgOrderValue: number;
  refundRate: number; // 0..1

  // Engagement
  enrollmentsTotal: number;

  // Catalogue
  coursesTotal: number;
  coursesPublished: number;
  coursesScheduled: number;
  coursesDraft: number;
  coursesArchived: number;

  // People
  learnersTotal: number;
  learnersActive: number;
  learnersCompleted: number;
  learnersInactive: number;
  instructorsTotal: number;
  instructorsActive: number;
  instructorsPending: number;

  // Breakdowns
  enrollmentsByCategory: CategoryRow[];
  topCourses: TopCourseRow[];
  methods: MethodRow[];
  statuses: StatusRow[];
  leadStages: StageRow[];
  leadsTotal: number;
};

const METHOD_LABEL: Record<PaymentMethodKind, string> = {
  credit: "Credit / Debit Card",
  paypal: "PayPal",
  bank: "Bank Transfer",
};

const STATUS_LABEL_TXN: Record<TxnStatus, string> = {
  successful: "Successful",
  pending: "Pending",
  refunded: "Refunded",
};

const STAGE_ORDER: LeadStatus[] = [
  "new",
  "contacted",
  "qualified",
  "followup",
  "enrolled",
  "archived",
];

export async function getReports(): Promise<ReportsData> {
  const [courses, categories, learners, instructors, payments, LEADS] = await Promise.all([
    getAdminCourses({ pageSize: 96 }),
    getCategories(),
    getLearners(),
    getInstructors(),
    getAdminPayments(),
    getLeads(),
  ]);

  const txns = payments.transactions;
  const sumBy = (pred: (s: TxnStatus) => boolean) =>
    txns.filter((t) => pred(t.status)).reduce((n, t) => n + t.amount, 0);

  const collectedRevenue = sumBy((s) => s === "successful");
  const paidCount = txns.filter((t) => t.status === "successful").length;
  const refundCount = txns.filter((t) => t.status === "refunded").length;

  // Payment method breakdown (successful transactions = collected money)
  const methods: MethodRow[] = (
    Object.keys(METHOD_LABEL) as PaymentMethodKind[]
  ).map((key) => {
    const rows = txns.filter((t) => t.method === key && t.status === "successful");
    return {
      key,
      label: METHOD_LABEL[key],
      count: rows.length,
      amount: rows.reduce((n, t) => n + t.amount, 0),
    };
  });

  // Payment status breakdown (all transactions)
  const statuses: StatusRow[] = (
    Object.keys(STATUS_LABEL_TXN) as TxnStatus[]
  ).map((key) => {
    const rows = txns.filter((t) => t.status === key);
    return {
      key,
      label: STATUS_LABEL_TXN[key],
      count: rows.length,
      amount: rows.reduce((n, t) => n + t.amount, 0),
    };
  });

  // Enrollments by category (real engagement, summed from courses)
  const enrollmentsByCategory: CategoryRow[] = categories
    .map((cat) => {
      const inCat = courses.items.filter((c) => c.categorySlug === cat.slug);
      return {
        slug: cat.slug,
        name: cat.name,
        courses: inCat.length,
        enrollments: inCat.reduce((n, c) => n + c.enrolled, 0),
      };
    })
    .filter((c) => c.courses > 0)
    .sort((a, b) => b.enrollments - a.enrollments);

  const topCourses: TopCourseRow[] = [...courses.items]
    .sort((a, b) => b.enrolled - a.enrolled)
    .slice(0, 8)
    .map((c) => ({
      slug: c.slug,
      title: c.title,
      category: c.category.name,
      enrolled: c.enrolled,
      price: c.price,
      status: c.status,
    }));

  const leadStages: StageRow[] = STAGE_ORDER.map((key) => ({
    key,
    label: STATUS_LABEL[key],
    count: LEADS.filter((l) => l.status === key).length,
  })).filter((s) => s.count > 0);

  const byStatus = (s: string) => courses.items.filter((c) => c.status === s).length;

  return {
    collectedRevenue,
    paidCount,
    pendingAmount: sumBy((s) => s === "pending"),
    refundCount,
    txnCount: txns.length,
    avgOrderValue: paidCount > 0 ? Math.round(collectedRevenue / paidCount) : 0,
    refundRate: txns.length > 0 ? refundCount / txns.length : 0,

    enrollmentsTotal: courses.items.reduce((n, c) => n + c.enrolled, 0),

    coursesTotal: courses.total,
    coursesPublished: byStatus("published"),
    coursesScheduled: byStatus("scheduled"),
    coursesDraft: byStatus("draft"),
    coursesArchived: byStatus("archived"),

    learnersTotal: learners.items.length,
    learnersActive: learners.items.filter((l) => l.status === "active").length,
    learnersCompleted: learners.items.filter((l) => l.status === "completed").length,
    learnersInactive: learners.items.filter((l) => l.status === "inactive").length,
    instructorsTotal: instructors.items.length,
    instructorsActive: instructors.items.filter((i) => i.status === "active").length,
    instructorsPending: instructors.items.filter((i) => i.status === "pending").length,

    enrollmentsByCategory,
    topCourses,
    methods,
    statuses,
    leadStages,
    leadsTotal: LEADS.length,
  };
}
