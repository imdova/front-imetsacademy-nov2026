import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategories, getCourseBySlug } from "@/lib/dal/courses";
import { courseToForm } from "@/features/courses/edit-mapping";
import { CourseWizard } from "@/features/courses/components/admin/wizard/course-wizard";

export const metadata: Metadata = { title: "Edit Course · Admin" };

export default async function EditCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let course;
  try {
    course = await getCourseBySlug(slug);
  } catch {
    notFound();
  }

  const categories = await getCategories();

  return (
    <CourseWizard
      mode="edit"
      courseRef={{ id: course.id, slug: course.slug }}
      initialValues={courseToForm(course)}
      categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
    />
  );
}
