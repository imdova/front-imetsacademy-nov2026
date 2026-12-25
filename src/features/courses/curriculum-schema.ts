import { z } from "zod";

/** Course curriculum (authoring) contract shared by the admin editor + adapters. */

export const resourceTypeSchema = z.enum(["pdf", "ppt", "xls"]);

export const lessonResourceSchema = z.object({
  type: resourceTypeSchema.default("pdf"),
  name: z.string().min(1),
  size: z.string().default(""),
});

export const cmsLessonSchema = z.object({
  title: z.string().min(1),
  code: z.string().default(""),
  duration: z.string().default("00:00"),
  type: z.string().default("video"),
  preview: z.boolean().default(false),
  videoUrl: z.string().default(""),
  whatYouLearn: z.array(z.string()).default([]),
  resources: z.array(lessonResourceSchema).default([]),
});

export const quizOptionSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
});

export const quizQuestionSchema = z.object({
  qid: z.string().min(1),
  text: z.string().min(1),
  options: z.array(quizOptionSchema).min(2),
  correct: z.string().min(1),
});

export const moduleQuizSchema = z.object({
  timeLimitMin: z.number().int().min(1).max(240).default(20),
  passingScore: z.number().int().min(0).max(100).default(70),
  questions: z.array(quizQuestionSchema).default([]),
});

export const cmsModuleSchema = z.object({
  title: z.string().min(1),
  code: z.string().default(""),
  lessons: z.array(cmsLessonSchema).default([]),
  quiz: moduleQuizSchema.nullable().default(null),
});

export const curriculumSchema = z.object({
  modules: z.array(cmsModuleSchema).default([]),
});

export type ResourceType = z.infer<typeof resourceTypeSchema>;
export type LessonResource = z.infer<typeof lessonResourceSchema>;
export type CmsLesson = z.infer<typeof cmsLessonSchema>;
export type QuizOption = z.infer<typeof quizOptionSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type ModuleQuiz = z.infer<typeof moduleQuizSchema>;
export type CmsModule = z.infer<typeof cmsModuleSchema>;
export type Curriculum = z.infer<typeof curriculumSchema>;
