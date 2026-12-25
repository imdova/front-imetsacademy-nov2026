import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, GraduationCap, Layers, Plus, Upload, Users } from "lucide-react";
import { getAdminCategoriesData } from "@/features/categories/dal";
import { routes } from "@/config/routes";
import { formatCount } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { CategoriesTable } from "@/features/categories/components/categories-table";

export const metadata: Metadata = { title: "Course Categories · Admin" };

export default async function AdminCategoriesPage() {
  const { items } = await getAdminCategoriesData();

  // KPIs derived from the rows, so they reconcile with the table below.
  const activeCount = items.filter((c) => c.status === "active").length;
  const totalCourses = items.reduce((n, c) => n + c.courses, 0);
  const totalEnrollments = items.reduce((n, c) => n + c.enrollments, 0);

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-body-sm">
        <Link href={routes.admin.courses} className="font-medium text-primary hover:underline">Courses</Link>
        <span className="text-ink-subtle">/</span>
        <span className="text-ink-muted">Course Categories</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-h1 text-ink">Course Categories</h1>
          <p className="mt-1 text-body text-ink-muted">
            Create, organize, and manage course categories for your platform.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Button variant="outline" size="lg">
            <Upload className="size-5" aria-hidden="true" />
            Import
          </Button>
          <Button asChild size="lg">
            <Link href={routes.admin.newCategory}>
              <Plus className="size-5" aria-hidden="true" />
              Add Category
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard tone="primary" icon={<Layers className="size-5" />} value={formatCount(items.length)} label="Total Categories" hint={`${formatCount(activeCount)} active`} />
        <StatCard tone="teal" icon={<CircleCheck className="size-5" />} value={formatCount(activeCount)} label="Active" hint={`${formatCount(items.length - activeCount)} inactive`} />
        <StatCard tone="violet" icon={<GraduationCap className="size-5" />} value={formatCount(totalCourses)} label="Courses" hint="across all categories" />
        <StatCard tone="warm" icon={<Users className="size-5" />} value={formatCount(totalEnrollments)} label="Enrollments" hint="sum across categories" />
      </div>

      <CategoriesTable categories={items} />
    </div>
  );
}
