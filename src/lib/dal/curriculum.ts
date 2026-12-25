import "server-only";
import { serverEnv } from "@/lib/env.server";
import * as mockAdapter from "@/lib/db/curriculum";
import * as apiAdapter from "@/lib/api/curriculum";
import { curriculumSchema, type Curriculum } from "@/features/courses/curriculum-schema";

/** Curriculum authoring DAL — picks the adapter and Zod-parses both ends. */
const adapter = serverEnv.DATA_SOURCE === "api" ? apiAdapter : mockAdapter;

export async function getCourseCurriculum(ref: { id: string; slug: string }): Promise<Curriculum> {
  const raw = await adapter.getCurriculum(ref);
  return curriculumSchema.parse(raw);
}

export async function saveCourseCurriculum(
  ref: { id: string; slug: string },
  input: Curriculum,
): Promise<Curriculum> {
  const data = curriculumSchema.parse(input);
  const raw = await adapter.saveCurriculum(ref, data);
  return curriculumSchema.parse(raw);
}
