import type { Metadata } from "next";
import { LeadsManagement } from "@/features/crm/components/leads-management";
import { getLeads } from "@/features/crm/dal";

export const metadata: Metadata = { title: "Leads · CRM · Admin" };

export default async function Page() {
  const leads = await getLeads();
  return <LeadsManagement leads={leads} />;
}
