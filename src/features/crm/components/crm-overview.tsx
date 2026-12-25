"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CreditCard,
  Filter,
  GraduationCap,
  Megaphone,
  Users,
  UsersRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { routes } from "@/config/routes";
import { formatPrice } from "@/lib/format";
import { Avatar } from "@/components/shared/avatar";
import { cn } from "@/lib/utils";
import type { Lead, LeadSource, LeadStatus } from "@/features/crm/data";
import type { CrmPayments } from "@/features/crm/get-crm-summary";
import { ScoreBadge, SOURCE_LABEL, SourceCell, StatusPill } from "@/features/crm/components/shared";

const SUBTABS = [
  { label: "Overview", href: routes.admin.crm.overview },
  { label: "Leads", href: routes.admin.crm.leads },
  { label: "Pipeline", href: routes.admin.crm.pipeline },
  { label: "Sales Deals", href: routes.admin.crm.deals },
  { label: "Enrollments", href: routes.admin.crm.enrollments },
  { label: "Payments & Installments", href: routes.admin.crm.payments },
  { label: "Marketing", href: routes.admin.crm.overview },
  { label: "Reports", href: routes.admin.reports },
];

// Everything is derived from the leads list so the KPI tiles, the marketing-
// source breakdown and the pipeline columns reconcile with the Recent Leads
// table (the single source of truth).
function deriveFrom(leads: Lead[]) {
  const counts = new Map<LeadSource, number>();
  for (const l of leads) counts.set(l.source, (counts.get(l.source) ?? 0) + 1);
  const marketingBreakdown = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([source, n]) => ({ label: SOURCE_LABEL[source], leads: n }));

  const pipelineColumns = (
    [
      { key: "new", title: "New Leads", status: "new", tint: "bg-surface-alt" },
      { key: "contacted", title: "Contacted", status: "contacted", tint: "bg-primary-50" },
      { key: "qualified", title: "Qualified", status: "qualified", tint: "bg-orange-50" },
      { key: "followup", title: "Proposal / Follow-up", status: "followup", tint: "bg-violet-50" },
      { key: "enrolled", title: "Won (Enrolled)", status: "enrolled", tint: "bg-success-50" },
    ] satisfies { key: string; title: string; status: LeadStatus; tint: string }[]
  ).map((s) => {
    const inStage = leads.filter((l) => l.status === s.status);
    return {
      ...s,
      count: inStage.length,
      shown: inStage.slice(0, 2).map((l) => ({
        name: l.name,
        course: l.interestedIn,
        meta: l.updated,
        won: s.status === "enrolled",
      })),
      extra: Math.max(0, inStage.length - 2),
    };
  });

  return {
    totalLeads: leads.length,
    qualifiedLeads: leads.filter((l) => l.status === "qualified").length,
    enrolledLeads: leads.filter((l) => l.status === "enrolled").length,
    marketingBreakdown,
    pipelineColumns,
  };
}

export function CrmOverview({ payments, leads }: { payments: CrmPayments; leads: Lead[] }) {
  const {
    totalLeads: TOTAL_LEADS,
    qualifiedLeads: QUALIFIED_LEADS,
    enrolledLeads: ENROLLED_LEADS,
    marketingBreakdown: MARKETING_BREAKDOWN,
    pipelineColumns: PIPELINE_COLUMNS,
  } = deriveFrom(leads);
  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-on-dark"><UsersRound className="size-6" aria-hidden="true" /></span>
          <div>
            <h1 className="text-h1 text-ink">CRM &ndash; Marketing, Sales &amp; Enrollments</h1>
            <p className="mt-1 text-body text-ink-muted">Manage leads, pipeline, payments, installments, and course enrollments in one place.</p>
          </div>
        </div>
        <button type="button" disabled title="Date range filtering is coming soon" aria-label="Date range: last 30 days (coming soon)" className="inline-flex shrink-0 cursor-not-allowed items-center gap-2 rounded-lg border border-border-input bg-surface px-3 py-2.5 text-body-sm font-medium text-ink opacity-40">
          <CalendarDays className="size-4 text-ink-subtle" aria-hidden="true" />Last 30 Days <span className="text-ink-subtle">Oct 1 – Oct 30, 2026</span>
        </button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi icon={Users} tone="primary" value={TOTAL_LEADS.toLocaleString()} label="Total Leads" />
        <Kpi icon={UsersRound} tone="violet" value={QUALIFIED_LEADS.toLocaleString()} label="Qualified Leads" />
        <Kpi icon={GraduationCap} tone="teal" value={ENROLLED_LEADS.toLocaleString()} label="Enrolled" />
        <Kpi icon={CreditCard} tone="success" value={formatPrice(payments.collected)} label="Collected Revenue" />
        <Kpi icon={Wallet} tone="rose" value={formatPrice(payments.outstanding)} label="Outstanding" />
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 overflow-x-auto">
        {SUBTABS.map((t, i) => (
          <Link key={t.label} href={t.href} className={cn("flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2.5 text-body-sm font-semibold transition-colors", i === 0 ? "border-primary bg-primary text-on-dark" : "border-border bg-surface text-ink-muted hover:border-primary/40")}>{t.label}</Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        {/* Left column */}
        <div className="space-y-6">
          {/* Pipeline */}
          <section className="rounded-xl border border-border bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="inline-flex items-center gap-2 text-h4 text-ink"><Filter className="size-5 text-primary" aria-hidden="true" />Sales Pipeline</h2>
              <Link href={routes.admin.crm.pipeline} className="inline-flex items-center gap-1 text-body-sm font-semibold text-primary hover:underline">View Pipeline<ArrowRight className="size-4" aria-hidden="true" /></Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
              {PIPELINE_COLUMNS.map((col) => (
                <div key={col.key} className="rounded-lg border border-border">
                  <div className={cn("rounded-t-lg px-3 py-2", col.tint)}>
                    <p className="text-caption font-bold text-ink">{col.title}</p>
                    <p className="text-h4 font-extrabold text-ink">{col.count.toLocaleString()}</p>
                  </div>
                  <div className="space-y-2 p-2">
                    {col.shown.map((l) => (
                      <div key={l.name} className="rounded-md bg-surface-alt p-2">
                        <p className="truncate text-caption font-bold text-ink">{l.name}</p>
                        <p className="truncate text-[11px] text-ink-subtle">{l.course}</p>
                        <p className="mt-0.5 text-[11px] text-ink-subtle">{l.won ? "✓ Enrolled" : l.meta}</p>
                      </div>
                    ))}
                    {col.shown.length === 0 ? (
                      <p className="py-2 text-center text-[11px] text-ink-subtle">No leads</p>
                    ) : col.extra > 0 ? (
                      <p className="pt-1 text-center text-[11px] font-semibold text-primary">+ {col.extra.toLocaleString()} more</p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent leads */}
          <section className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-h4 text-ink"><Users className="size-5 text-primary" aria-hidden="true" />Recent Leads</h2>
              <Link href={routes.admin.crm.leads} className="inline-flex items-center gap-1 text-body-sm font-semibold text-primary hover:underline">View All<ArrowRight className="size-4" aria-hidden="true" /></Link>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-body-sm">
                <thead><tr className="border-b border-border text-caption text-ink-subtle">
                  <th className="px-3 py-2 text-start font-semibold">Lead</th>
                  <th className="px-3 py-2 text-start font-semibold">Source</th>
                  <th className="px-3 py-2 text-start font-semibold">Interested In</th>
                  <th className="px-3 py-2 text-start font-semibold">Score</th>
                  <th className="px-3 py-2 text-start font-semibold">Status</th>
                  <th className="px-3 py-2 text-start font-semibold">Owner</th>
                </tr></thead>
                <tbody>
                  {leads.slice(0, 5).map((l) => (
                    <tr key={l.id} className="border-b border-border last:border-0">
                      <td className="px-3 py-2.5"><div className="flex items-center gap-2"><Avatar initials={l.initials} size="sm" /><div className="min-w-0"><p className="truncate font-bold text-ink">{l.name}</p><p className="text-caption text-ink-subtle">{l.phone}</p></div></div></td>
                      <td className="px-3 py-2.5"><SourceCell source={l.source} /></td>
                      <td className="px-3 py-2.5 text-ink-muted">{l.interestedIn}</td>
                      <td className="px-3 py-2.5"><ScoreBadge score={l.score} /></td>
                      <td className="px-3 py-2.5"><StatusPill status={l.status} /></td>
                      <td className="px-3 py-2.5"><Avatar initials={l.owner.split(" ").map((p) => p[0]).join("")} size="sm" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-2 text-h4 text-ink"><CreditCard className="size-5 text-primary" aria-hidden="true" />Payments &amp; Installments</h3>
              <Link href={routes.admin.crm.payments} className="text-caption font-semibold text-primary hover:underline">View Details</Link>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <MiniMoney value={formatPrice(payments.billed)} label="Billed" tone="primary" />
              <MiniMoney value={formatPrice(payments.collected)} label="Collected" tone="teal" />
              <MiniMoney value={formatPrice(payments.outstanding)} label="Outstanding" tone="warm" />
            </div>
            <div className="mt-4 flex items-center justify-between text-caption"><span className="font-semibold text-success">Collected {payments.paidPct}%</span><span className="font-semibold text-danger">Outstanding {payments.outstandingPct}%</span></div>
            <div className="mt-1 flex h-2.5 overflow-hidden rounded-pill bg-rose-50"><div className="h-full rounded-s-pill bg-success" style={{ width: `${payments.paidPct}%` }} /></div>
          </section>

          <section className="rounded-xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-2 text-h4 text-ink"><Megaphone className="size-5 text-primary" aria-hidden="true" />Marketing Performance</h3>
              <button type="button" disabled title="Campaigns are coming soon" aria-label="View campaigns (coming soon)" className="cursor-not-allowed text-caption font-semibold text-primary opacity-40">View Campaigns</button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {MARKETING_BREAKDOWN.map((m) => (
                <div key={m.label} className="text-center">
                  <p className="text-h3 font-extrabold text-ink">{m.leads.toLocaleString()}</p>
                  <p className="text-caption text-ink-subtle">{m.label} Leads</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, tone, value, label, trend, sub }: { icon: LucideIcon; tone: "primary" | "violet" | "teal" | "success" | "rose"; value: string; label: string; trend?: string; sub?: string }) {
  const tones = { primary: "bg-primary-50 text-primary", violet: "bg-violet-50 text-violet", teal: "bg-teal-50 text-teal", success: "bg-success-50 text-success", rose: "bg-rose-50 text-danger" };
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4">
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl", tones[tone])}><Icon className="size-5" aria-hidden="true" /></span>
      <div className="min-w-0">
        <p className="text-stat font-extrabold leading-none text-ink">{value}</p>
        <p className="mt-1 text-caption text-ink-muted">{label}</p>
        {trend && <p className="text-caption font-bold text-success">↑ {trend}</p>}
        {sub && <p className="text-caption text-ink-subtle">{sub}</p>}
      </div>
    </div>
  );
}

function MiniMoney({ value, label, tone }: { value: string; label: string; tone: "primary" | "teal" | "warm" }) {
  const tones = { primary: "text-primary", teal: "text-teal", warm: "text-orange" };
  return (<div className="rounded-lg bg-surface-alt p-2.5"><p className={cn("font-extrabold", tones[tone])}>{value}</p><p className="text-[11px] text-ink-subtle">{label}</p></div>);
}
