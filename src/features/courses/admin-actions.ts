"use server";

import { revalidatePath } from "next/cache";
import {
  createCourse,
  deleteCourse,
  duplicateCourse,
  updateCourse,
  updateCourseSettings,
} from "@/lib/dal/courses";
import { saveCourseCurriculum } from "@/lib/dal/curriculum";
import { presignMaterial, type PresignResult } from "@/lib/api/uploads";
import { serverEnv } from "@/lib/env.server";
import { routes } from "@/config/routes";
import { logger } from "@/lib/logger";
import { createCourseFormSchema, type CreateCourseForm } from "@/features/courses/wizard-schema";
import { courseSettingsPatchSchema, type CourseSettingsPatch } from "@/features/courses/schemas";
import { curriculumSchema, type Curriculum } from "@/features/courses/curriculum-schema";

export type CreateCourseResult = { ok: true; slug: string } | { ok: false; error: string };
export type UpdateCourseResult = { ok: true; slug: string } | { ok: false; error: string };
export type DeleteCourseResult = { ok: true } | { ok: false; error: string };
export type DuplicateCourseResult = { ok: true; slug: string } | { ok: false; error: string };
export type SaveCurriculumResult =
  | { ok: true; curriculum: Curriculum }
  | { ok: false; error: string };
export type PresignResponse = { ok: true; presign: PresignResult } | { ok: false; error: string };

/** Get a presigned S3 URL so the browser can upload a lesson video/document. */
export async function presignMaterialAction(
  filename: string,
  contentType: string,
): Promise<PresignResponse> {
  if (serverEnv.DATA_SOURCE !== "api") {
    return { ok: false, error: "File uploads require the live API (set DATA_SOURCE=api)." };
  }
  try {
    const presign = await presignMaterial(filename, contentType);
    return { ok: true, presign };
  } catch (err) {
    logger.error("presignMaterialAction failed", err);
    return { ok: false, error: "Could not start the upload. Please try again." };
  }
}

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

/** Update course-detail settings: status, visibility, pricing, registration. */
export async function updateCourseSettingsAction(
  ref: { id: string; slug: string },
  patch: CourseSettingsPatch,
): Promise<UpdateCourseResult> {
  const parsed = courseSettingsPatchSchema.safeParse(patch);
  if (!parsed.success) {
    return { ok: false, error: "Some values are invalid. Please review and try again." };
  }
  try {
    const updated = await updateCourseSettings(ref, parsed.data);
    revalidatePath(routes.admin.courses);
    revalidatePath(routes.admin.courseDetail(ref.slug));
    logger.info("Course settings updated", { slug: updated.slug, status: updated.status });
    return { ok: true, slug: updated.slug };
  } catch (error) {
    logger.error("Update course settings failed", error);
    return { ok: false, error: "Something went wrong saving. Please try again." };
  }
}

/** Save a course's full curriculum (modules, lessons, quizzes) from the editor. */
export async function saveCurriculumAction(
  ref: { id: string; slug: string },
  values: Curriculum,
): Promise<SaveCurriculumResult> {
  const parsed = curriculumSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Some curriculum fields are invalid. Please review and try again." };
  }
  try {
    const curriculum = await saveCourseCurriculum(ref, parsed.data);
    revalidatePath(routes.admin.courseDetail(ref.slug));
    revalidatePath(routes.player.lesson(ref.slug));
    logger.info("Curriculum saved", { slug: ref.slug, modules: curriculum.modules.length });
    return { ok: true, curriculum };
  } catch (error) {
    logger.error("Save curriculum failed", error);
    return { ok: false, error: "Something went wrong saving the curriculum. Please try again." };
  }
}

/** Delete a course (admin). */
export async function deleteCourseAction(ref: {
  id: string;
  slug: string;
}): Promise<DeleteCourseResult> {
  try {
    await deleteCourse(ref);
    revalidatePath(routes.admin.courses);
    revalidatePath(routes.admin.courseDetail(ref.slug));
    logger.info("Course deleted", { slug: ref.slug });
    return { ok: true };
  } catch (error) {
    logger.error("Delete course failed", error);
    return { ok: false, error: "Something went wrong deleting the course. Please try again." };
  }
}

/** Duplicate a course into a new draft (admin). */
export async function duplicateCourseAction(ref: {
  id: string;
  slug: string;
}): Promise<DuplicateCourseResult> {
  try {
    const copy = await duplicateCourse(ref);
    revalidatePath(routes.admin.courses);
    logger.info("Course duplicated", { from: ref.slug, to: copy.slug });
    return { ok: true, slug: copy.slug };
  } catch (error) {
    logger.error("Duplicate course failed", error);
    return { ok: false, error: "Something went wrong duplicating the course. Please try again." };
  }
}
