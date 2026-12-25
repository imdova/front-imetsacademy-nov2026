import Link from "next/link";
import { ArrowRight, BadgeDollarSign, GraduationCap, Receipt, RotateCcw } from "lucide-react";
import { routes } from "@/config/routes";
import { formatCount, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatCard } from "@/components/shared/stat-card";
import type { ReportsData } from "@/features/admin-reports/get-reports";

export function ReportsView({ data }: { data: ReportsData }) {
  const refundPct = Math.round(data.refundRate * 100);

  return (
    <div className="space-y-6">
      {/* KPI row — all figures derived from current data */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          tone="primary"
          icon={<BadgeDollarSign className="size-5" aria-hidden="true" />}
          label="Collected revenue"
          value={formatPrice(data.collectedRevenue)}
          hint={`${formatCount(data.paidCount)} successful payments`}
        />
        <StatCard
          tone="teal"
          icon={<GraduationCap className="size-5" aria-hidden="true" />}
          label="Enrollments"
          value={formatCount(data.enrollmentsTotal)}
          hint={`across ${formatCount(data.coursesTotal)} courses`}
        />
        <StatCard
          tone="violet"
          icon={<Receipt className="size-5" aria-hidden="true" />}
          label="Avg. order value"
          value={formatPrice(data.avgOrderValue)}
          hint="collected ÷ successful payments"
        />
        <StatCard
          tone="warm"
          icon={<RotateCcw className="size-5" aria-hidden="true" />}
          label="Refund rate"
          value={`${refundPct}%`}
          hint={`${formatCount(data.refundCount)} of ${formatCount(data.txnCount)} transactions`}
        />
      </div>

      <p className="text-caption text-ink-subtle">
        Figures are derived from the current catalogue, learners, payments, and CRM data.
        “Collected revenue” counts successful payments only; enrollments are the engagement metric
        and are kept separate from catalogue list prices.
      </p>

      {/* Enrollments by category + Top courses */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-h4 text-ink">Enrollments by category</h2>
              <p className="text-caption text-ink-subtle">
                {formatCount(data.enrollmentsTotal)} enrollments across {formatCount(data.enrollmentsByCategory.length)} categories
              </p>
            </div>
            <Link href={routes.admin.categories} className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline">
              Categories <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="space-y-3">
            {data.enrollmentsByCategory.length === 0 ? (
              <EmptyRow label="No enrolled courses yet" />
            ) : (
              data.enrollmentsByCategory.map((c) => (
                <Bar
                  key={c.slug}
                  label={c.name}
                  sub={`${formatCount(c.courses)} course${c.courses === 1 ? "" : "s"}`}
                  value={c.enrollments}
                  max={data.enrollmentsByCategory[0]!.enrollments}
                  display={formatCount(c.enrollments)}
                  tone="bg-primary/80"
                />
              ))
            )}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-h4 text-ink">Top courses by enrollments</h2>
            <Link href={routes.admin.courses} className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline">
              All courses <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-body-sm">
              <thead>
                <tr className="border-b border-border text-caption text-ink-subtle">
                  <th className="py-2 pe-3 text-start font-semibold">Course</th>
                  <th className="px-3 py-2 text-end font-semibold">Enrolled</th>
                  <th className="ps-3 py-2 text-end font-semibold">Price</th>
                </tr>
              </thead>
              <tbody>
                {data.topCourses.map((c) => (
                  <tr key={c.slug} className="border-b border-border last:border-0">
                    <td className="py-2.5 pe-3">
                      <Link href={routes.admin.courseDetail(c.slug)} className="font-medium text-ink hover:text-primary">
                        {c.title}
                      </Link>
                      <p className="truncate text-caption text-ink-subtle">{c.category}</p>
                    </td>
                    <td className="px-3 py-2.5 text-end font-semibold text-ink">{formatCount(c.enrolled)}</td>
                    <td className="ps-3 py-2.5 text-end text-ink-muted">{formatPrice(c.price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Payments breakdown */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="text-h4 text-ink">Payment status</h2>
          <p className="text-caption text-ink-subtle">
            {formatCount(data.txnCount)} transactions · {formatPrice(data.collectedRevenue)} collected
          </p>
          <div className="mt-4 space-y-3">
            {data.statuses.map((s) => (
              <Bar
                key={s.key}
                label={s.label}
                sub={`${formatCount(s.count)} txn${s.count === 1 ? "" : "s"}`}
                value={s.amount}
                max={Math.max(1, ...data.statuses.map((x) => x.amount))}
                display={formatPrice(s.amount)}
                tone={STATUS_TONE[s.key] ?? "bg-ink-subtle"}
              />
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="text-h4 text-ink">Collected by payment method</h2>
            <Link href={routes.admin.payments} className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline">
              Payments <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <p className="text-caption text-ink-subtle">Successful payments only</p>
          <div className="mt-4 space-y-3">
            {data.methods.map((m) => (
              <Bar
                key={m.key}
                label={m.label}
                sub={`${formatCount(m.count)} payment${m.count === 1 ? "" : "s"}`}
                value={m.amount}
                max={Math.max(1, ...data.methods.map((x) => x.amount))}
                display={formatPrice(m.amount)}
                tone="bg-teal"
              />
            ))}
          </div>
        </section>
      </div>

      {/* Pipeline + audience mix */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-border bg-surface p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-h4 text-ink">Leads by stage</h2>
              <p className="text-caption text-ink-subtle">{formatCount(data.leadsTotal)} leads in the pipeline</p>
            </div>
            <Link href={routes.admin.crm.pipeline} className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline">
              Pipeline <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="space-y-3">
            {data.leadStages.map((s) => (
              <Bar
                key={s.key}
                label={s.label}
                value={s.count}
                max={Math.max(1, ...data.leadStages.map((x) => x.count))}
                display={formatCount(s.count)}
                tone="bg-accent"
              />
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="text-h4 text-ink">Audience & catalogue</h2>
          <dl className="mt-4 space-y-3 text-body-sm">
            <MixRow label="Learners" value={`${formatCount(data.learnersTotal)}`} sub={`${formatCount(data.learnersActive)} active · ${formatCount(data.learnersCompleted)} completed`} />
            <MixRow label="Instructors" value={`${formatCount(data.instructorsTotal)}`} sub={`${formatCount(data.instructorsActive)} active · ${formatCount(data.instructorsPending)} pending`} />
            <MixRow
              label="Courses"
              value={`${formatCount(data.coursesTotal)}`}
              sub={[
                `${formatCount(data.coursesPublished)} published`,
                data.coursesScheduled > 0 ? `${formatCount(data.coursesScheduled)} scheduled` : null,
                `${formatCount(data.coursesDraft)} draft`,
                data.coursesArchived > 0 ? `${formatCount(data.coursesArchived)} archived` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            />
          </dl>
          <Link href={routes.admin.learners} className="mt-5 inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline">
            Learners <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}

const STATUS_TONE: Record<string, string> = {
  successful: "bg-success",
  pending: "bg-accent",
  refunded: "bg-danger",
};

function Bar({
  label,
  sub,
  value,
  max,
  display,
  tone,
}: {
  label: string;
  sub?: string;
  value: number;
  max: number;
  display: string;
  tone: string;
}) {
  const pct = max > 0 ? Math.max(2, Math.round((value / max) * 100)) : 0;
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <span className="truncate text-body-sm text-ink">
          {label}
          {sub ? <span className="ms-2 text-caption text-ink-subtle">{sub}</span> : null}
        </span>
        <span className="shrink-0 text-body-sm font-semibold text-ink">{display}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-pill bg-surface-alt">
        <div className={cn("h-full rounded-pill", tone)} style={{ width: `${value > 0 ? pct : 0}%` }} />
      </div>
    </div>
  );
}

function MixRow({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
      <div className="min-w-0">
        <dt className="font-medium text-ink">{label}</dt>
        <dd className="truncate text-caption text-ink-subtle">{sub}</dd>
      </div>
      <span className="shrink-0 text-h4 text-ink">{value}</span>
    </div>
  );
}

function EmptyRow({ label }: { label: string }) {
  return <p className="rounded-lg border border-dashed border-border bg-surface-alt/50 px-4 py-6 text-center text-body-sm text-ink-subtle">{label}</p>;
}
