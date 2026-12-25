import "server-only";
import type { Curriculum, CmsModule } from "@/features/courses/curriculum-schema";

/** Mock curriculum store (preview mode). Saves persist for the server lifetime. */

const store = new Map<string, Curriculum>();

function seedCurriculum(slug: string): Curriculum {
  const title = slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  const themes = [
    "Fundamentals",
    "Core Methods & Frameworks",
    "Applied Practice",
    "Tools & Techniques",
    "Case Studies & Best Practices",
    "Capstone Project",
  ];
  const modules: CmsModule[] = themes.map((label, mi) => ({
    title: `Module ${mi + 1}: ${label}`,
    code: `m${mi + 1}`,
    lessons: Array.from({ length: 4 }, (_, li) => ({
      title: `${mi + 1}.${li + 1} ${label} — Part ${li + 1}`,
      code: `${mi + 1}.${li + 1}`,
      duration: "12:00",
      type: "video",
      preview: mi === 0 && li === 0,
      videoUrl: "",
      whatYouLearn: [
        `Understand the core ideas of ${label.toLowerCase()}`,
        `Apply ${title} to real scenarios`,
      ],
      resources: [{ type: "pdf" as const, name: `${label} — Summary.pdf`, size: "1.8 MB" }],
    })),
    quiz:
      mi === 1
        ? {
            timeLimitMin: 15,
            passingScore: 70,
            questions: [
              {
                qid: "q1",
                text: `What is the main goal of studying ${title}?`,
                options: [
                  { key: "A", label: "To apply proven methods to real problems" },
                  { key: "B", label: "To memorize definitions only" },
                ],
                correct: "A",
              },
            ],
          }
        : null,
  }));
  return { modules };
}

export async function getCurriculum(ref: { id: string; slug: string }): Promise<Curriculum> {
  const existing = store.get(ref.slug);
  if (existing) return structuredClone(existing);
  const seeded = seedCurriculum(ref.slug);
  store.set(ref.slug, seeded);
  return structuredClone(seeded);
}

export async function saveCurriculum(
  ref: { id: string; slug: string },
  data: Curriculum,
): Promise<Curriculum> {
  store.set(ref.slug, structuredClone(data));
  return structuredClone(data);
}
