"use server";

import { revalidatePath } from "next/cache";
import { submitQuiz, completeLesson } from "@/features/player/data";
import type { QuizAnswer, QuizResult, LessonComplete } from "@/features/player/data";
import { routes } from "@/config/routes";

/** Grade a quiz submission on the server; correct answers never reach the client pre-submit. */
export async function submitQuizAction(slug: string, answers: QuizAnswer[]): Promise<QuizResult> {
  return submitQuiz(slug, answers);
}

/** Mark the current lesson complete, advance progress, and refresh the player. */
export async function completeLessonAction(slug: string, code: string): Promise<LessonComplete> {
  const result = await completeLesson(slug, code);
  revalidatePath(routes.player.lesson(slug));
  return result;
}
