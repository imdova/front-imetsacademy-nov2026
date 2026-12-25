import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLeadById } from "@/features/crm/dal";
import { LeadDetails } from "@/features/crm/components/lead-details";

export const metadata: Metadata = { title: "Lead Details · CRM · Admin" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await getLeadById(id);
  if (!lead) notFound();
  return <LeadDetails lead={lead} />;
}
