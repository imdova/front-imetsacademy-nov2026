import "server-only";
import { apiFetch, unwrap } from "@/lib/api/client";

/** Instructors HTTP adapter (NestJS users module). */
export type ApiInstructor = {
  id: string;
  name: string;
  email: string;
  initials?: string;
  expertise?: string;
  status?: "active" | "pending" | "inactive";
  coursesCount?: number;
  enrollmentsCount?: number;
  rating?: number;
  revenue?: number;
  createdAt?: string;
};

export async function listInstructors(): Promise<ApiInstructor[]> {
  const res = await apiFetch("/users/instructors", {
    auth: true,
    next: { tags: ["instructors"] },
  });
  return unwrap<ApiInstructor[]>(res);
}

export async function setInstructorStatus(
  id: string,
  status: "active" | "pending" | "inactive",
): Promise<ApiInstructor> {
  const res = await apiFetch(`/users/${id}/status`, {
    method: "PATCH",
    body: { status },
    auth: true,
  });
  return unwrap<ApiInstructor>(res);
}
