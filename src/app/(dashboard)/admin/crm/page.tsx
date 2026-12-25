import type { Metadata } from "next";
import { CrmOverview } from "@/features/crm/components/crm-overview";
import { getCrmPayments } from "@/features/crm/get-crm-summary";

export const metadata: Metadata = { title: "CRM · Admin" };

export default async function Page() {
  const payments = await getCrmPayments();
  return <CrmOverview payments={payments} />;
}
