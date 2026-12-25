import type { Metadata } from "next";
import { routes } from "@/config/routes";
import { AdminPageHeader } from "@/components/shared/admin-page-header";
import { getReports } from "@/features/admin-reports/get-reports";
import { ReportsView } from "@/features/admin-reports/components/reports-view";

export const metadata: Metadata = { title: "Reports · Admin" };

export default async function AdminReportsPage() {
  const data = await getReports();

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      <AdminPageHeader
        title="Reports"
        description="Revenue, enrollments, and pipeline — derived from your current data."
        breadcrumbs={[{ label: "Dashboard", href: routes.admin.dashboard }, { label: "Reports" }]}
      />
      <ReportsView data={data} />
    </div>
  );
}
