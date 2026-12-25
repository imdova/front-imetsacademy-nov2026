import "server-only";
import { apiFetch, unwrap } from "@/lib/api/client";
import type {
  PlayerCourse,
  LessonDetail,
  Quiz,
  QuizAnswer,
  QuizResult,
  LessonComplete,
} from "@/features/player/data";
import type { CurriculumModule } from "@/features/player/curriculum";

/** Course player HTTP adapter (NestJS player module). */
export type CurriculumResponse = { modules: CurriculumModule[]; currentId: string };

export async function getPlayerCourse(slug: string): Promise<PlayerCourse> {
  const res = await apiFetch(`/player/${slug}`, { auth: true, next: { tags: ["player"] } });
  return unwrap<PlayerCourse>(res);
}

export async function getCurriculum(slug: string): Promise<CurriculumResponse> {
  const res = await apiFetch(`/player/${slug}/curriculum`, {
    auth: true,
    next: { tags: ["player"] },
  });
  return unwrap<CurriculumResponse>(res);
}

export async function getLesson(slug: string, code: string): Promise<LessonDetail> {
  const res = await apiFetch(`/player/${slug}/lessons/${code}`, {
    auth: true,
    next: { tags: ["player"] },
  });
  return unwrap<LessonDetail>(res);
}

export async function completeLesson(slug: string, code: string): Promise<LessonComplete> {
  const res = await apiFetch(`/player/${slug}/lessons/${code}/complete`, {
    method: "POST",
    auth: true,
  });
  return unwrap<LessonComplete>(res);
}

export async function getQuiz(slug: string): Promise<Quiz> {
  const res = await apiFetch(`/player/${slug}/quiz`, { auth: true, next: { tags: ["player"] } });
  return unwrap<Quiz>(res);
}

export async function submitQuiz(slug: string, answers: QuizAnswer[]): Promise<QuizResult> {
  const res = await apiFetch(`/player/${slug}/quiz/submit`, {
    method: "POST",
    body: { answers },
    auth: true,
  });
  return unwrap<QuizResult>(res);
}
