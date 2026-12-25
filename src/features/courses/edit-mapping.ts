import type { CourseWithRelations } from "@/features/courses/schemas";
import type { CourseType, CreateCourseForm, PublishOption } from "@/features/courses/wizard-schema";

/**
 * Maps a stored course back into the wizard's form shape so the edit flow can
 * pre-fill the create wizard. The wizard covers fewer fields than a full course
 * (no price, description, instructor, benefits, thumbnail), so those are left to
 * the update merge, not carried here.
 */

const COURSE_TYPE_BY_PROGRAM: Record<CourseWithRelations["programType"], CourseType> = {
  diploma: "diploma",
  "certification-prep": "certificate",
};

function publishFromStatus(status: CourseWithRelations["status"]): PublishOption {
  if (status === "scheduled") return "schedule";
  if (status === "draft" || status === "archived") return "draft";
  return "publish-now";
}

export function courseToForm(course: CourseWithRelations): CreateCourseForm {
  const curriculum =
    course.curriculum.length > 0
      ? course.curriculum.map((m) => ({
          title: m.title,
          description: "",
          lessons:
            m.lessons.length > 0
              ? m.lessons.map((l) => ({ title: l.title, durationMin: l.durationMin }))
              : [{ title: "Lesson 1", durationMin: 10 }],
          materials: [],
        }))
      : [
          {
            title: "Introduction",
            description: "",
            lessons: [{ title: "Welcome & Course Overview", durationMin: 10 }],
            materials: [],
          },
        ];

  return {
    title: course.title,
    courseType: COURSE_TYPE_BY_PROGRAM[course.programType] ?? "diploma",
    categorySlug: course.categorySlug,
    subcategory: "",
    summary: course.summary,
    thumbnail: "",
    durationMonths: course.durationMonths,
    learningMode: course.learningMode,
    sessions: course.sessions,
    language: course.language,
    curriculum,
    publishOption: publishFromStatus(course.status),
  };
}
