import "server-only";
import { apiFetch, unwrap } from "@/lib/api/client";

/** Learners (students) HTTP adapter (NestJS enrollments module). */
export type ApiLearner = {
  id: string;
  name: string;
  email: string;
  enrollments: number;
  progress: number;
  status: "active" | "completed" | "inactive";
  joined: string;
  lastActivityAt: string | null;
};

export async function listLearners(): Promise<ApiLearner[]> {
  const res = await apiFetch("/enrollments/learners", {
    auth: true,
    next: { tags: ["learners"] },
  });
  return unwrap<ApiLearner[]>(res);
}
