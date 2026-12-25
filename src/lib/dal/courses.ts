import "server-only";
import { z } from "zod";
import { serverEnv } from "@/lib/env.server";
import * as mockAdapter from "@/lib/db/courses";
import * as apiAdapter from "@/lib/api/courses";
import {
  categorySchema,
  courseListQuerySchema,
  courseListResponseSchema,
  courseSettingsPatchSchema,
  courseWithRelationsSchema,
  type CourseListQueryRaw,
  type CourseSettingsPatch,
} from "@/features/courses/schemas";
import { createCourseFormSchema, type CreateCourseForm } from "@/features/courses/wizard-schema";

/**
 * Courses Data Access Layer — the ONLY data entry point for the UI.
 * Chooses the adapter from DATA_SOURCE and Zod-parses every response so backend
 * contract drift is caught here, never in components.
 */
const adapter = serverEnv.DATA_SOURCE === "api" ? apiAdapter : mockAdapter;

export async function getCourses(input: CourseListQueryRaw = {}) {
  const query = courseListQuerySchema.parse(input);
  const raw = await adapter.listCourses(query);
  return courseListResponseSchema.parse(raw);
}

/**
 * Admin/instructor course list — includes drafts and archived.
 * Uses the authenticated admin endpoint when DATA_SOURCE=api; falls back to
 * the plain list for the mock adapter (which already carries every status).
 */
export async function getAdminCourses(input: CourseListQueryRaw = {}) {
  const query = courseListQuerySchema.parse(input);
  const raw =
    "listAdminCourses" in adapter
      ? await (adapter as typeof apiAdapter).listAdminCourses(query)
      : await adapter.listCourses(query);
  return courseListResponseSchema.parse(raw);
}

export async function getCourseBySlug(slug: string) {
  const raw = await adapter.getCourseBySlug(slug);
  return courseWithRelationsSchema.parse(raw);
}

export async function getFeaturedCourses(limit = 4) {
  const raw = await adapter.listFeaturedCourses(limit);
  return z.array(courseWithRelationsSchema).parse(raw);
}

export async function getCategories() {
  const raw = await adapter.listCategories();
  return z.array(categorySchema).parse(raw);
}

export async function createCourse(input: CreateCourseForm) {
  const data = createCourseFormSchema.parse(input);
  const raw = await adapter.createCourse(data);
  return courseWithRelationsSchema.parse(raw);
}

/**
 * Updates the wizard-covered fields of an existing course, merging over the
 * stored record so fields the wizard doesn't manage (price, description,
 * instructor, benefits) are preserved. `ref` carries both id and slug so the
 * mock adapter can match by slug and the API adapter can PATCH by id.
 */
export async function updateCourse(ref: { id: string; slug: string }, input: CreateCourseForm) {
  const data = createCourseFormSchema.parse(input);
  const raw = await adapter.updateCourse(ref, data);
  return courseWithRelationsSchema.parse(raw);
}

/**
 * Updates a small set of course-detail settings (status, visibility, pricing,
 * registration) without going through the lossy wizard mapping.
 */
export async function updateCourseSettings(
  ref: { id: string; slug: string },
  patch: CourseSettingsPatch,
) {
  const data = courseSettingsPatchSchema.parse(patch);
  const raw = await adapter.updateCourseSettings(ref, data);
  return courseWithRelationsSchema.parse(raw);
}

export async function deleteCourse(ref: { id: string; slug: string }) {
  await adapter.deleteCourse(ref);
}

/** Creates a draft copy of an existing course and returns it. */
export async function duplicateCourse(ref: { id: string; slug: string }) {
  const raw = await adapter.duplicateCourse(ref);
  return courseWithRelationsSchema.parse(raw);
}
