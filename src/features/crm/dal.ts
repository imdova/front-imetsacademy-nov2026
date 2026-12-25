import "server-only";
import { serverEnv } from "@/lib/env.server";
import * as crmApi from "@/lib/api/crm";
import type { ApiLead } from "@/lib/api/crm";
import { LEADS, type Lead, type LeadSource, type LeadStatus } from "@/features/crm/data";

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

/** Humanize an ISO timestamp into a relative "x ago" label. */
function relativeTime(iso: string | undefined): string {
  if (!iso) return "—";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const secs = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (secs < 60) return "just now";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function toLead(api: ApiLead): Lead {
  return {
    id: api.id,
    name: api.name,
    role: api.role ?? "",
    initials: initials(api.name),
    phone: api.phone ?? "",
    email: api.email ?? "",
    interestedIn: api.interestedIn ?? "",
    source: (api.source ?? "website") as LeadSource,
    score: api.score ?? 0,
    status: (api.status ?? "new") as LeadStatus,
    owner: api.owner ?? "",
    updated: relativeTime(api.updatedAt),
    location: api.location ?? "",
  };
}

/** Admin CRM leads — from the backend when DATA_SOURCE=api, else the mock. */
export async function getLeads(): Promise<Lead[]> {
  if (serverEnv.DATA_SOURCE !== "api") return LEADS;
  return (await crmApi.listLeads()).map(toLead);
}

export async function getLeadById(id: string): Promise<Lead | undefined> {
  if (serverEnv.DATA_SOURCE !== "api") return LEADS.find((l) => l.id === id);
  try {
    return toLead(await crmApi.getLead(id));
  } catch {
    return undefined;
  }
}
