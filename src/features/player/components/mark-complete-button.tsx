"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { completeLessonAction } from "@/features/player/actions";

/** Marks the current lesson complete, advancing the learner's progress. */
export function MarkCompleteButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);

  function onClick() {
    startTransition(async () => {
      await completeLessonAction(slug, "current");
      setDone(true);
      router.refresh();
    });
  }

  return (
    <Button variant={done ? "primary" : "outline"} onClick={onClick} disabled={pending || done}>
      <CircleCheck className="size-4" aria-hidden="true" />
      {pending ? "Saving…" : done ? "Completed" : "Mark as complete"}
    </Button>
  );
}
