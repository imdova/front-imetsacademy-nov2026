"use server";

import { submitQuiz } from "@/features/player/data";
import type { QuizAnswer, QuizResult } from "@/features/player/data";

/** Grade a quiz submission on the server; correct answers never reach the client pre-submit. */
export async function submitQuizAction(slug: string, answers: QuizAnswer[]): Promise<QuizResult> {
  return submitQuiz(slug, answers);
}
