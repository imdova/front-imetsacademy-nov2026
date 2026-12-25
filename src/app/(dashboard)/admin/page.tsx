import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { routes } from "@/config/routes";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/shared/admin-page-header";
import { getDashboard } from "@/features/admin-dashboard/get-dashboard";
import { DashboardView } from "@/features/admin-dashboard/components/dashboard-view";

export const metadata: Metadata = { title: "Dashboard · Admin" };

export default async function AdminDashboardPage() {
  const data = await getDashboard();

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      <AdminPageHeader
        title="Dashboard"
        description="An overview of your academy's performance."
        actions={
          <Button asChild>
            <Link href={routes.admin.newCourse}>
              <Plus className="size-4" aria-hidden="true" />
              New course
            </Link>
          </Button>
        }
      />
      <DashboardView data={data} />
    </div>
  );
}
