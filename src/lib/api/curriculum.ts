import "server-only";
import { apiFetch, unwrap } from "@/lib/api/client";
import type { Curriculum, CmsModule } from "@/features/courses/curriculum-schema";

/** HTTP adapter for the course curriculum CMS (NestJS courses module). */

type ApiResource = { type?: string; name: string; size?: string };
type ApiLesson = {
  title: string;
  code?: string;
  duration?: string;
  type?: string;
  preview?: boolean;
  videoUrl?: string | null;
  whatYouLearn?: string[];
  resources?: ApiResource[];
};
type ApiQuizOption = { key: string; label: string };
type ApiQuizQuestion = { qid: string; text: string; options?: ApiQuizOption[]; correct: string };
type ApiQuiz = { timeLimitMin?: number; passingScore?: number; questions?: ApiQuizQuestion[] };
type ApiModule = {
  title: string;
  code?: string;
  lessons?: ApiLesson[];
  quiz?: ApiQuiz | null;
};

function resourceType(t?: string): "pdf" | "ppt" | "xls" {
  return t === "ppt" || t === "xls" ? t : "pdf";
}

function mapModule(m: ApiModule): CmsModule {
  return {
    title: m.title,
    code: m.code ?? "",
    lessons: (m.lessons ?? []).map((l) => ({
      title: l.title,
      code: l.code ?? "",
      duration: l.duration ?? "00:00",
      type: l.type ?? "video",
      preview: l.preview ?? false,
      videoUrl: l.videoUrl ?? "",
      whatYouLearn: l.whatYouLearn ?? [],
      resources: (l.resources ?? []).map((r) => ({
        type: resourceType(r.type),
        name: r.name,
        size: r.size ?? "",
      })),
    })),
    quiz: m.quiz
      ? {
          timeLimitMin: m.quiz.timeLimitMin ?? 20,
          passingScore: m.quiz.passingScore ?? 70,
          questions: (m.quiz.questions ?? []).map((q) => ({
            qid: q.qid,
            text: q.text,
            options: (q.options ?? []).map((o) => ({ key: o.key, label: o.label })),
            correct: q.correct,
          })),
        }
      : null,
  };
}

export async function getCurriculum(ref: { id: string; slug: string }): Promise<Curriculum> {
  const res = await apiFetch(`/courses/${encodeURIComponent(ref.id)}/curriculum`, {
    auth: true,
    next: { tags: ["courses", `course:${ref.slug}`] },
  });
  const modules = unwrap<ApiModule[]>(res);
  return { modules: modules.map(mapModule) };
}

export async function saveCurriculum(
  ref: { id: string; slug: string },
  data: Curriculum,
): Promise<Curriculum> {
  const res = await apiFetch(`/courses/${encodeURIComponent(ref.id)}/curriculum`, {
    method: "PUT",
    body: { modules: data.modules },
    auth: true,
  });
  const updated = unwrap<{ curriculum?: ApiModule[] }>(res);
  return { modules: (updated.curriculum ?? data.modules).map(mapModule) };
}
