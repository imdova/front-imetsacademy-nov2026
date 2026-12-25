import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminCategoriesData } from "@/features/categories/dal";
import { routes } from "@/config/routes";
import { CategoryForm } from "@/features/categories/components/category-form";

export const metadata: Metadata = { title: "Edit Category · Admin" };

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { items } = await getAdminCategoriesData();
  const category = items.find((c) => c.id === id);
  if (!category) notFound();

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-body-sm">
        <Link href={routes.admin.courses} className="font-medium text-primary hover:underline">Courses</Link>
        <span className="text-ink-subtle">/</span>
        <Link href={routes.admin.categories} className="font-medium text-primary hover:underline">Categories</Link>
        <span className="text-ink-subtle">/</span>
        <span className="text-ink-muted">Edit Category</span>
      </nav>

      <div className="flex items-start gap-3">
        <Link
          href={routes.admin.categories}
          aria-label="Back to categories"
          className="mt-1 inline-flex size-9 items-center justify-center rounded-md border border-border-input text-ink-muted hover:border-primary hover:text-primary"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="text-h1 text-ink">Edit Category</h1>
          <p className="mt-1 text-body text-ink-muted">
            Update the details, icon, and settings for “{category.name}”.
          </p>
        </div>
      </div>

      <CategoryForm
        mode="category"
        parents={[]}
        initial={{
          id: category.id,
          name: category.name,
          slug: category.slug,
          description: category.description,
          icon: category.icon,
          color: category.color,
          order: category.order,
          active: category.status === "active",
        }}
      />
    </div>
  );
}
