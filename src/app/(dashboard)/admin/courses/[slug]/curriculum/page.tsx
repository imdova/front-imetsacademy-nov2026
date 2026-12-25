import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCourseBySlug } from "@/lib/dal/courses";
import { getCourseCurriculum } from "@/lib/dal/curriculum";
import { routes } from "@/config/routes";
import { CurriculumEditor } from "@/features/courses/components/admin/curriculum-editor";

export const metadata: Metadata = { title: "Edit Curriculum · Admin" };

export default async function AdminCourseCurriculumPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let course;
  try {
    course = await getCourseBySlug(slug);
  } catch {
    notFound();
  }
  const curriculum = await getCourseCurriculum({ id: course.id, slug: course.slug });

  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-body-sm">
        <Link href={routes.admin.courses} className="font-medium text-primary hover:underline">
          Courses
        </Link>
        <span className="text-ink-subtle">/</span>
        <Link
          href={routes.admin.courseDetail(course.slug)}
          className="font-medium text-primary hover:underline"
        >
          {course.title}
        </Link>
        <span className="text-ink-subtle">/</span>
        <span className="text-ink-muted">Curriculum</span>
      </nav>

      <div className="flex items-start gap-3">
        <Link
          href={routes.admin.courseDetail(course.slug)}
          aria-label="Back to course"
          className="mt-1 inline-flex size-9 items-center justify-center rounded-md border border-border-input text-ink-muted hover:border-primary hover:text-primary"
        >
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="text-h1 text-ink">Curriculum</h1>
          <p className="mt-1 text-body text-ink-muted">
            Build the modules, lessons, and quizzes learners see in the course player.
          </p>
        </div>
      </div>

      <CurriculumEditor
        courseRef={{ id: course.id, slug: course.slug }}
        title={course.title}
        initial={curriculum.modules}
      />
    </div>
  );
}
