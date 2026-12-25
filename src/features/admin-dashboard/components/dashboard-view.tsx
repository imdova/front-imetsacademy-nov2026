import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  BookOpen,
  CreditCard,
  FolderTree,
  GraduationCap,
  LayoutGrid,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { routes } from "@/config/routes";
import { formatCount, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatCard } from "@/components/shared/stat-card";
import { Avatar } from "@/components/shared/avatar";
import type { DashboardData, RecentLead, RecentTxn } from "@/features/admin-dashboard/get-dashboard";

export function DashboardView({ data }: { data: DashboardData }) {
  return (
    <div className="space-y-6">
      {/* KPI row — every figure derived from the data it links to */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          tone="primary"
          icon={<BadgeDollarSign className="size-5" aria-hidden="true" />}
          label="Revenue (collected)"
          value={formatPrice(data.revenue)}
          hint={`${formatCount(data.paidCount)} successful payments`}
        />
        <StatCard
          tone="teal"
          icon={<Users className="size-5" aria-hidden="true" />}
          label="Learners"
          value={formatCount(data.learnersTotal)}
          hint={`${formatCount(data.learnersActive)} active`}
        />
        <StatCard
          tone="violet"
          icon={<BookOpen className="size-5" aria-hidden="true" />}
          label="Courses"
          value={formatCount(data.coursesTotal)}
          hint={`${formatCount(data.coursesPublished)} published · ${formatCount(data.categoriesTotal)} categories`}
        />
        <StatCard
          tone="warm"
          icon={<UserPlus className="size-5" aria-hidden="true" />}
          label="Leads (CRM)"
          value={formatCount(data.leadsTotal)}
          hint={`${formatCount(data.leadsNew)} new`}
        />
      </div>

      {/* Needs attention */}
      {(data.instructorsPending > 0 || data.pendingAmount > 0) && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {data.instructorsPending > 0 && (
            <AttentionCard
              href={routes.admin.instructors}
              icon={<UserCheck className="size-5" aria-hidden="true" />}
              title={`${formatCount(data.instructorsPending)} instructor${data.instructorsPending === 1 ? "" : "s"} awaiting review`}
              body="Review and approve pending instructor applications."
            />
          )}
          {data.pendingAmount > 0 && (
            <AttentionCard
              href={routes.admin.payments}
              icon={<CreditCard className="size-5" aria-hidden="true" />}
              title={`${formatPrice(data.pendingAmount)} in pending payments`}
              body="Payments awaiting confirmation or settlement."
            />
          )}
        </div>
      )}

      {/* Revenue trend + course mix */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="rounded-xl border border-border bg-surface p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-h4 text-ink">Revenue trend</h2>
              <p className="text-caption text-ink-subtle">
                Collected revenue by day · {formatPrice(data.revenue)} total
              </p>
            </div>
            <Link
              href={routes.admin.payments}
              className="inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline"
            >
              Payments <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <RevenueChart points={data.revenueTrend} />
        </section>

        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="text-h4 text-ink">Course mix</h2>
          <p className="text-caption text-ink-subtle">
            {formatCount(data.coursesTotal)} courses by status
          </p>
          <div className="mt-4 space-y-3">
            <StatusBar label="Published" value={data.coursesPublished} total={data.coursesTotal} tone="bg-success" />
            <StatusBar label="Scheduled" value={data.coursesScheduled} total={data.coursesTotal} tone="bg-primary" />
            <StatusBar label="Draft" value={data.coursesDraft} total={data.coursesTotal} tone="bg-accent" />
            <StatusBar label="Archived" value={data.coursesArchived} total={data.coursesTotal} tone="bg-ink-subtle" />
          </div>
          <Link
            href={routes.admin.courses}
            className="mt-5 inline-flex items-center gap-1 text-caption font-semibold text-primary hover:underline"
          >
            Manage courses <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </section>
      </div>

      {/* Recent activity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-h4 text-ink">Recent transactions</h2>
            <Link href={routes.admin.payments} className="text-caption font-semibold text-primary hover:underline">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {data.recentTransactions.map((t) => (
              <TxnRow key={t.id} txn={t} />
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-border bg-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-h4 text-ink">Recent leads</h2>
            <Link href={routes.admin.crm.leads} className="text-caption font-semibold text-primary hover:underline">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {data.recentLeads.map((l) => (
              <LeadRow key={l.id} lead={l} />
            ))}
          </ul>
        </section>
      </div>

      {/* Quick actions */}
      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="text-h4 text-ink">Quick actions</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <QuickAction href={routes.admin.newCourse} icon={<BookOpen className="size-5" aria-hidden="true" />} label="New course" />
          <QuickAction href={routes.admin.categories} icon={<FolderTree className="size-5" aria-hidden="true" />} label="Categories" />
          <QuickAction href={routes.admin.learners} icon={<Users className="size-5" aria-hidden="true" />} label="Learners" />
          <QuickAction href={routes.admin.instructors} icon={<GraduationCap className="size-5" aria-hidden="true" />} label="Instructors" />
          <QuickAction href={routes.admin.payments} icon={<CreditCard className="size-5" aria-hidden="true" />} label="Payments" />
          <QuickAction href={routes.admin.crm.leads} icon={<LayoutGrid className="size-5" aria-hidden="true" />} label="CRM leads" />
        </div>
      </section>
    </div>
  );
}

function AttentionCard({
  href,
  icon,
  title,
  body,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-xl border border-accent/40 bg-accent-50 p-4 transition-colors hover:border-accent"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent-text">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-body-sm font-semibold text-ink">{title}</p>
        <p className="text-caption text-ink-muted">{body}</p>
      </div>
      <ArrowRight className="mt-1 size-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

function RevenueChart({ points }: { points: { label: string; value: number }[] }) {
  const max = Math.max(1, ...points.map((p) => p.value));
  return (
    <figure className="m-0">
      <figcaption className="sr-only">Collected revenue by month</figcaption>
      <div
        className="flex h-40 items-end gap-2"
        role="img"
        aria-label={`Revenue by month: ${points.map((p) => `${p.label} ${formatPrice(p.value)}`).join(", ")}`}
      >
        {points.map((p) => (
          <div key={p.label} className="flex h-full flex-1 items-end" title={`${p.label}: ${formatPrice(p.value)}`}>
            <div
              className="w-full rounded-t-md bg-primary/80 transition-colors hover:bg-primary"
              style={{ height: `${Math.max(3, Math.round((p.value / max) * 100))}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {points.map((p) => (
          <span key={p.label} className="flex-1 truncate text-center text-caption text-ink-subtle">
            {p.label}
          </span>
        ))}
      </div>
    </figure>
  );
}

function StatusBar({ label, value, total, tone }: { label: string; value: number; total: number; tone: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-caption">
        <span className="text-ink-muted">{label}</span>
        <span className="font-semibold text-ink">{formatCount(value)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-pill bg-surface-alt">
        <div className={cn("h-full rounded-pill", tone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const txnStatusClass: Record<RecentTxn["status"], string> = {
  successful: "bg-success-50 text-success",
  pending: "bg-accent-50 text-accent-text",
  refunded: "bg-danger-50 text-danger",
};

function TxnRow({ txn }: { txn: RecentTxn }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <Avatar initials={txn.initials} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-body-sm font-medium text-ink">{txn.name}</p>
        <p className="truncate text-caption text-ink-subtle">{txn.course}</p>
      </div>
      <div className="text-end">
        <p className="text-body-sm font-semibold text-ink">{formatPrice(txn.amount)}</p>
        <span className={cn("inline-block rounded-pill px-2 py-0.5 text-[11px] font-semibold capitalize", txnStatusClass[txn.status])}>
          {txn.status}
        </span>
      </div>
    </li>
  );
}

function LeadRow({ lead }: { lead: RecentLead }) {
  return (
    <li>
      <Link href={routes.admin.crm.leadDetail(lead.id)} className="flex items-center gap-3 py-2.5 hover:opacity-80">
        <Avatar initials={lead.initials} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-body-sm font-medium text-ink">{lead.name}</p>
          <p className="truncate text-caption text-ink-subtle">{lead.interestedIn}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-pill bg-surface-alt px-2 py-0.5 text-[11px] font-semibold text-ink-muted">{lead.statusLabel}</span>
          <span className="text-caption font-semibold text-ink-subtle">{lead.score}</span>
        </div>
      </Link>
    </li>
  );
}

function QuickAction({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-2 rounded-lg border border-border bg-surface-alt px-3 py-4 text-center transition-colors hover:border-primary hover:bg-primary-50"
    >
      <span className="flex size-10 items-center justify-center rounded-lg bg-primary-50 text-primary">{icon}</span>
      <span className="text-caption font-semibold text-ink">{label}</span>
    </Link>
  );
}
