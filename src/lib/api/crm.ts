import "server-only";
import { apiFetch, unwrap } from "@/lib/api/client";
import type { LeadSource, LeadStatus } from "@/features/crm/data";

/** CRM leads HTTP adapter (NestJS crm module). */
export type ApiLead = {
  id: string;
  name: string;
  role?: string;
  phone?: string;
  email?: string;
  interestedIn?: string;
  source?: LeadSource;
  score?: number;
  status?: LeadStatus;
  owner?: string;
  location?: string;
  updatedAt?: string;
};

export async function listLeads(): Promise<ApiLead[]> {
  const res = await apiFetch("/crm/leads", { auth: true, next: { tags: ["leads"] } });
  return unwrap<ApiLead[]>(res);
}

export async function getLead(id: string): Promise<ApiLead> {
  const res = await apiFetch(`/crm/leads/${id}`, { auth: true, next: { tags: ["leads"] } });
  return unwrap<ApiLead>(res);
}
