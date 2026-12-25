"use server";

import { revalidatePath, updateTag } from "next/cache";
import { setInstructorStatus, type InstructorStatus } from "@/features/instructors/data";
import { routes } from "@/config/routes";
import { logger } from "@/lib/logger";

export type InstructorActionResult = { ok: true } | { ok: false; error: string };

const VALID: InstructorStatus[] = ["active", "pending", "inactive"];

/** Change an instructor's review status (approve / reject / (de)activate). */
export async function setInstructorStatusAction(
  id: string,
  status: InstructorStatus,
): Promise<InstructorActionResult> {
  if (!id || !VALID.includes(status)) {
    return { ok: false, error: "Invalid request." };
  }
  try {
    await setInstructorStatus(id, status);
    revalidatePath(routes.admin.instructors);
    revalidatePath(routes.admin.dashboard);
    updateTag("instructors");
    logger.info("Instructor status changed", { id, status });
    return { ok: true };
  } catch (error) {
    logger.error("Set instructor status failed", error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
