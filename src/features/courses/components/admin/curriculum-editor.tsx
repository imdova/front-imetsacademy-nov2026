"use client";

import { useRef, useState, useTransition } from "react";
import {
  ChevronDown,
  GripVertical,
  Plus,
  Save,
  Trash2,
  ArrowUp,
  ArrowDown,
  HelpCircle,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { saveCurriculumAction, presignMaterialAction } from "@/features/courses/admin-actions";
import type {
  CmsModule,
  CmsLesson,
  ModuleQuiz,
  QuizQuestion,
  ResourceType,
} from "@/features/courses/curriculum-schema";

type Ref = { id: string; slug: string };

function emptyLesson(code: string): CmsLesson {
  return {
    title: "New lesson",
    code,
    duration: "10:00",
    type: "video",
    preview: false,
    videoUrl: "",
    whatYouLearn: [],
    resources: [],
  };
}

function emptyModule(code: string): CmsModule {
  return { title: "New module", code, lessons: [emptyLesson(`${code}.1`)], quiz: null };
}

function emptyQuiz(): ModuleQuiz {
  return {
    timeLimitMin: 20,
    passingScore: 70,
    questions: [emptyQuestion("q1")],
  };
}

function emptyQuestion(qid: string): QuizQuestion {
  return {
    qid,
    text: "New question",
    options: [
      { key: "A", label: "Option A" },
      { key: "B", label: "Option B" },
    ],
    correct: "A",
  };
}

function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length || from < 0 || from >= arr.length) return arr;
  const next = arr.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item as T);
  return next;
}

type UploadedMaterial = {
  publicUrl: string;
  kind: "video" | "pdf" | "ppt" | "xls";
  name: string;
  size: string;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[i]}`;
}

/** Presign + PUT the file straight to S3; returns the public URL and metadata. */
async function uploadMaterial(file: File): Promise<UploadedMaterial> {
  const res = await presignMaterialAction(file.name, file.type);
  if (!res.ok) throw new Error(res.error);
  const put = await fetch(res.presign.uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type },
  });
  if (!put.ok) throw new Error("Upload to storage failed");
  return { publicUrl: res.presign.publicUrl, kind: res.presign.kind, name: file.name, size: formatBytes(file.size) };
}

/** A button that opens the file picker and uploads the chosen file to S3. */
function MaterialUpload({
  accept,
  label,
  onUploaded,
}: {
  accept: string;
  label: string;
  onUploaded: (m: UploadedMaterial) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const { error } = useToast();

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      onUploaded(await uploadMaterial(file));
    } catch (err) {
      error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={onChange} />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="size-4" aria-hidden="true" />
        {busy ? "Uploading…" : label}
      </Button>
    </>
  );
}

export function CurriculumEditor({
  courseRef,
  title,
  initial,
}: {
  courseRef: Ref;
  title: string;
  initial: CmsModule[];
}) {
  const [modules, setModules] = useState<CmsModule[]>(initial);
  const [pending, startTransition] = useTransition();
  const { success, error } = useToast();

  const totalLessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  const totalQuizzes = modules.filter((m) => m.quiz && m.quiz.questions.length).length;

  function setModule(mi: number, patch: Partial<CmsModule>) {
    setModules((ms) => ms.map((m, i) => (i === mi ? { ...m, ...patch } : m)));
  }
  function setLesson(mi: number, li: number, patch: Partial<CmsLesson>) {
    setModules((ms) =>
      ms.map((m, i) =>
        i === mi
          ? { ...m, lessons: m.lessons.map((l, j) => (j === li ? { ...l, ...patch } : l)) }
          : m,
      ),
    );
  }
  function setQuiz(mi: number, patch: Partial<ModuleQuiz>) {
    setModules((ms) =>
      ms.map((m, i) => (i === mi && m.quiz ? { ...m, quiz: { ...m.quiz, ...patch } } : m)),
    );
  }
  function setQuestion(mi: number, qi: number, patch: Partial<QuizQuestion>) {
    setModules((ms) =>
      ms.map((m, i) =>
        i === mi && m.quiz
          ? {
              ...m,
              quiz: {
                ...m.quiz,
                questions: m.quiz.questions.map((q, j) => (j === qi ? { ...q, ...patch } : q)),
              },
            }
          : m,
      ),
    );
  }

  function save() {
    startTransition(async () => {
      const res = await saveCurriculumAction(courseRef, { modules });
      if (res.ok) {
        setModules(res.curriculum.modules);
        success(`Curriculum saved — ${res.curriculum.modules.length} modules updated.`);
      } else {
        error(res.error);
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
        <div>
          <p className="text-body-sm font-bold text-ink">{title}</p>
          <p className="text-caption text-ink-subtle">
            {modules.length} modules · {totalLessons} lessons · {totalQuizzes} quizzes
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() =>
              setModules((ms) => [...ms, emptyModule(`m${ms.length + 1}`)])
            }
          >
            <Plus className="size-4" aria-hidden="true" />
            Add module
          </Button>
          <Button onClick={save} disabled={pending}>
            <Save className="size-4" aria-hidden="true" />
            {pending ? "Saving…" : "Save curriculum"}
          </Button>
        </div>
      </div>

      {modules.length === 0 && (
        <p className="rounded-xl border border-dashed border-border-input p-8 text-center text-body-sm text-ink-muted">
          No modules yet. Add your first module to build the curriculum.
        </p>
      )}

      <div className="space-y-4">
        {modules.map((m, mi) => (
          <details
            key={mi}
            open
            className="group rounded-xl border border-border bg-surface [&_summary::-webkit-details-marker]:hidden"
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
              <GripVertical className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
              <div className="flex-1">
                <p className="text-body-sm font-bold text-ink">
                  {m.title || "Untitled module"}
                </p>
                <p className="text-caption text-ink-subtle">
                  {m.lessons.length} lessons{m.quiz ? " · quiz" : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <IconBtn
                  label="Move module up"
                  onClick={() => setModules((ms) => move(ms, mi, mi - 1))}
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                </IconBtn>
                <IconBtn
                  label="Move module down"
                  onClick={() => setModules((ms) => move(ms, mi, mi + 1))}
                >
                  <ArrowDown className="size-4" aria-hidden="true" />
                </IconBtn>
                <IconBtn
                  label="Delete module"
                  tone="danger"
                  onClick={() => setModules((ms) => ms.filter((_, i) => i !== mi))}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </IconBtn>
                <ChevronDown
                  className="size-4 text-ink-subtle transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </div>
            </summary>

            <div className="space-y-4 border-t border-border p-4">
              <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
                <Field label="Module title">
                  <Input
                    value={m.title}
                    onChange={(e) => setModule(mi, { title: e.target.value })}
                  />
                </Field>
                <Field label="Code">
                  <Input value={m.code} onChange={(e) => setModule(mi, { code: e.target.value })} />
                </Field>
              </div>

              {/* Lessons */}
              <div className="space-y-3">
                <p className="text-caption font-semibold uppercase tracking-wide text-ink-muted">
                  Lessons
                </p>
                {m.lessons.map((l, li) => (
                  <div key={li} className="rounded-lg border border-border-input bg-surface-alt p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-caption font-bold text-ink-muted">
                        Lesson {m.code || mi + 1}.{li + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <IconBtn
                          label="Move lesson up"
                          onClick={() =>
                            setModule(mi, { lessons: move(m.lessons, li, li - 1) })
                          }
                        >
                          <ArrowUp className="size-4" aria-hidden="true" />
                        </IconBtn>
                        <IconBtn
                          label="Move lesson down"
                          onClick={() =>
                            setModule(mi, { lessons: move(m.lessons, li, li + 1) })
                          }
                        >
                          <ArrowDown className="size-4" aria-hidden="true" />
                        </IconBtn>
                        <IconBtn
                          label="Delete lesson"
                          tone="danger"
                          onClick={() =>
                            setModule(mi, { lessons: m.lessons.filter((_, j) => j !== li) })
                          }
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </IconBtn>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-[1fr_110px_110px]">
                      <Field label="Title">
                        <Input
                          value={l.title}
                          onChange={(e) => setLesson(mi, li, { title: e.target.value })}
                        />
                      </Field>
                      <Field label="Code">
                        <Input
                          value={l.code}
                          onChange={(e) => setLesson(mi, li, { code: e.target.value })}
                        />
                      </Field>
                      <Field label="Duration">
                        <Input
                          value={l.duration}
                          placeholder="12:30"
                          onChange={(e) => setLesson(mi, li, { duration: e.target.value })}
                        />
                      </Field>
                    </div>
                    <div className="mt-3">
                      <Field label="Video URL">
                        <div className="flex items-center gap-2">
                          <Input
                            value={l.videoUrl}
                            placeholder="https://…"
                            onChange={(e) => setLesson(mi, li, { videoUrl: e.target.value })}
                          />
                          <MaterialUpload
                            accept="video/mp4,video/webm"
                            label="Upload"
                            onUploaded={(m) => setLesson(mi, li, { videoUrl: m.publicUrl })}
                          />
                        </div>
                      </Field>
                    </div>
                    <div className="mt-3">
                      <Field label="What you'll learn (one per line)">
                        <Textarea
                          rows={3}
                          value={l.whatYouLearn.join("\n")}
                          onChange={(e) =>
                            setLesson(mi, li, {
                              whatYouLearn: e.target.value
                                .split("\n")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                        />
                      </Field>
                    </div>
                    {/* Resources */}
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-caption font-semibold text-ink-muted">Resources</span>
                        <div className="flex items-center gap-3">
                          <MaterialUpload
                            accept=".pdf,.ppt,.pptx,.xls,.xlsx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                            label="Upload file"
                            onUploaded={(m) =>
                              setLesson(mi, li, {
                                resources: [
                                  ...l.resources,
                                  {
                                    type: m.kind === "video" ? "pdf" : m.kind,
                                    name: m.name,
                                    size: m.size,
                                  },
                                ],
                              })
                            }
                          />
                          <button
                            type="button"
                            className="text-caption font-semibold text-primary hover:underline"
                            onClick={() =>
                              setLesson(mi, li, {
                                resources: [
                                  ...l.resources,
                                  { type: "pdf", name: "New resource.pdf", size: "" },
                                ],
                              })
                            }
                          >
                            + Add manually
                          </button>
                        </div>
                      </div>
                      {l.resources.map((r, ri) => (
                        <div key={ri} className="flex items-center gap-2">
                          <NativeSelect
                            value={r.type}
                            className="w-24"
                            onChange={(e) =>
                              setLesson(mi, li, {
                                resources: l.resources.map((x, k) =>
                                  k === ri ? { ...x, type: e.target.value as ResourceType } : x,
                                ),
                              })
                            }
                          >
                            <option value="pdf">PDF</option>
                            <option value="ppt">PPT</option>
                            <option value="xls">XLS</option>
                          </NativeSelect>
                          <Input
                            value={r.name}
                            placeholder="File name"
                            onChange={(e) =>
                              setLesson(mi, li, {
                                resources: l.resources.map((x, k) =>
                                  k === ri ? { ...x, name: e.target.value } : x,
                                ),
                              })
                            }
                          />
                          <Input
                            value={r.size}
                            placeholder="2 MB"
                            className="w-24"
                            onChange={(e) =>
                              setLesson(mi, li, {
                                resources: l.resources.map((x, k) =>
                                  k === ri ? { ...x, size: e.target.value } : x,
                                ),
                              })
                            }
                          />
                          <IconBtn
                            label="Remove resource"
                            tone="danger"
                            onClick={() =>
                              setLesson(mi, li, {
                                resources: l.resources.filter((_, k) => k !== ri),
                              })
                            }
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </IconBtn>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setModule(mi, {
                      lessons: [...m.lessons, emptyLesson(`${m.code || mi + 1}.${m.lessons.length + 1}`)],
                    })
                  }
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add lesson
                </Button>
              </div>

              {/* Quiz */}
              <div className="rounded-lg border border-border-input p-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-caption font-semibold uppercase tracking-wide text-ink-muted">
                    <HelpCircle className="size-4" aria-hidden="true" />
                    Module quiz
                  </span>
                  {m.quiz ? (
                    <button
                      type="button"
                      className="text-caption font-semibold text-danger hover:underline"
                      onClick={() => setModule(mi, { quiz: null })}
                    >
                      Remove quiz
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="text-caption font-semibold text-primary hover:underline"
                      onClick={() => setModule(mi, { quiz: emptyQuiz() })}
                    >
                      + Add quiz
                    </button>
                  )}
                </div>

                {m.quiz && (
                  <div className="mt-3 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Time limit (min)">
                        <Input
                          type="number"
                          value={m.quiz.timeLimitMin}
                          onChange={(e) =>
                            setQuiz(mi, { timeLimitMin: Number(e.target.value) || 1 })
                          }
                        />
                      </Field>
                      <Field label="Passing score (%)">
                        <Input
                          type="number"
                          value={m.quiz.passingScore}
                          onChange={(e) =>
                            setQuiz(mi, { passingScore: Number(e.target.value) || 0 })
                          }
                        />
                      </Field>
                    </div>

                    {m.quiz.questions.map((q, qi) => (
                      <div key={qi} className="rounded-lg border border-border bg-surface-alt p-3">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-caption font-bold text-ink-muted">
                            Question {qi + 1}
                          </span>
                          <IconBtn
                            label="Delete question"
                            tone="danger"
                            onClick={() =>
                              setQuiz(mi, {
                                questions: m.quiz!.questions.filter((_, j) => j !== qi),
                              })
                            }
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </IconBtn>
                        </div>
                        <Field label="Question text">
                          <Textarea
                            rows={2}
                            value={q.text}
                            onChange={(e) => setQuestion(mi, qi, { text: e.target.value })}
                          />
                        </Field>
                        <div className="mt-2 space-y-2">
                          {q.options.map((o, oi) => (
                            <div key={oi} className="flex items-center gap-2">
                              <Input
                                value={o.key}
                                className="w-16"
                                onChange={(e) =>
                                  setQuestion(mi, qi, {
                                    options: q.options.map((x, k) =>
                                      k === oi ? { ...x, key: e.target.value } : x,
                                    ),
                                  })
                                }
                              />
                              <Input
                                value={o.label}
                                onChange={(e) =>
                                  setQuestion(mi, qi, {
                                    options: q.options.map((x, k) =>
                                      k === oi ? { ...x, label: e.target.value } : x,
                                    ),
                                  })
                                }
                              />
                              <IconBtn
                                label="Remove option"
                                tone="danger"
                                onClick={() =>
                                  setQuestion(mi, qi, {
                                    options: q.options.filter((_, k) => k !== oi),
                                  })
                                }
                              >
                                <Trash2 className="size-4" aria-hidden="true" />
                              </IconBtn>
                            </div>
                          ))}
                          <div className="flex items-center justify-between gap-3">
                            <button
                              type="button"
                              className="text-caption font-semibold text-primary hover:underline"
                              onClick={() =>
                                setQuestion(mi, qi, {
                                  options: [
                                    ...q.options,
                                    {
                                      key: String.fromCharCode(65 + q.options.length),
                                      label: "New option",
                                    },
                                  ],
                                })
                              }
                            >
                              + Add option
                            </button>
                            <label className="flex items-center gap-2 text-caption text-ink-muted">
                              Correct
                              <NativeSelect
                                value={q.correct}
                                className="w-20"
                                onChange={(e) => setQuestion(mi, qi, { correct: e.target.value })}
                              >
                                {q.options.map((o, oi) => (
                                  <option key={oi} value={o.key}>
                                    {o.key}
                                  </option>
                                ))}
                              </NativeSelect>
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setQuiz(mi, {
                          questions: [
                            ...m.quiz!.questions,
                            emptyQuestion(`q${m.quiz!.questions.length + 1}`),
                          ],
                        })
                      }
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      Add question
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </details>
        ))}
      </div>

      <div className="flex justify-end">
        <Button onClick={save} disabled={pending}>
          <Save className="size-4" aria-hidden="true" />
          {pending ? "Saving…" : "Save curriculum"}
        </Button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-caption text-ink-muted">{label}</Label>
      {children}
    </div>
  );
}

function IconBtn({
  label,
  onClick,
  children,
  tone,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  tone?: "danger";
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md text-ink-subtle transition-colors hover:bg-surface-alt",
        tone === "danger" ? "hover:text-danger" : "hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}
