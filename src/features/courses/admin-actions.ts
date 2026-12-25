"use server";

import { revalidatePath } from "next/cache";
import { createCourse, updateCourse } from "@/lib/dal/courses";
import { routes } from "@/config/routes";
import { logger } from "@/lib/logger";
import { createCourseFormSchema, type CreateCourseForm } from "@/features/courses/wizard-schema";

export type CreateCourseResult = { ok: true; slug: string } | { ok: false; error: string };
export type UpdateCourseResult = { ok: true; slug: string } | { ok: false; error: string };

/** Create a course from the admin wizard (re-validates, persists, revalidates). */
export async function createCourseAction(values: CreateCourseForm): Promise<CreateCourseResult> {
  const parsed = createCourseFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Some fields are invalid. Please review the form." };
  }
  try {
    const created = await createCourse(parsed.data);
    revalidatePath(routes.admin.courses);
    logger.info("Course created", { slug: created.slug, status: created.status });
    return { ok: true, slug: created.slug };
  } catch (error) {
    logger.error("Create course failed", error);
    return { ok: false, error: "Something went wrong creating the course. Please try again." };
  }
}

/** Update an existing course from the admin wizard (edit flow). */
export async function updateCourseAction(
  ref: { id: string; slug: string },
  values: CreateCourseForm,
): Promise<UpdateCourseResult> {
  const parsed = createCourseFormSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Some fields are invalid. Please review the form." };
  }
  try {
    const updated = await updateCourse(ref, parsed.data);
    revalidatePath(routes.admin.courses);
    revalidatePath(routes.admin.courseDetail(ref.slug));
    if (updated.slug !== ref.slug) revalidatePath(routes.admin.courseDetail(updated.slug));
    logger.info("Course updated", { slug: updated.slug, status: updated.status });
    return { ok: true, slug: updated.slug };
  } catch (error) {
    logger.error("Update course failed", error);
    return { ok: false, error: "Something went wrong saving the course. Please try again." };
  }
}
