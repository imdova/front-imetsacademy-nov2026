import type { Metadata } from "next";
import { CrmOverview } from "@/features/crm/components/crm-overview";
import { getCrmPayments } from "@/features/crm/get-crm-summary";
import { getLeads } from "@/features/crm/dal";

export const metadata: Metadata = { title: "CRM · Admin" };

export default async function Page() {
  const [payments, leads] = await Promise.all([getCrmPayments(), getLeads()]);
  return <CrmOverview payments={payments} leads={leads} />;
}
