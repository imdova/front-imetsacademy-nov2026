"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { routes } from "@/config/routes";
import { deleteCourseAction, duplicateCourseAction } from "@/features/courses/admin-actions";

/** Duplicate / Delete actions for the admin course-detail header. */
export function CourseDetailActions({
  id,
  slug,
  title,
}: {
  id: string;
  slug: string;
  title: string;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const ref = { id, slug };

  function onDuplicate() {
    startTransition(async () => {
      const res = await duplicateCourseAction(ref);
      if (res.ok) router.push(routes.admin.editCourse(res.slug));
    });
  }
  function onDelete() {
    startTransition(async () => {
      const res = await deleteCourseAction(ref);
      if (res.ok) {
        setConfirmOpen(false);
        router.push(routes.admin.courses);
      }
    });
  }

  return (
    <>
      <Button variant="outline" onClick={onDuplicate} disabled={pending}>
        <Copy className="size-4" aria-hidden="true" />
        Duplicate
      </Button>
      <Button
        variant="outline"
        onClick={() => setConfirmOpen(true)}
        disabled={pending}
        className="border-danger/40 text-danger hover:border-danger hover:bg-danger-50 hover:text-danger"
      >
        <Trash2 className="size-4" aria-hidden="true" />
        Delete
      </Button>
      <ConfirmDialog
        open={confirmOpen}
        title="Delete course?"
        message={`“${title}” will be permanently removed. This can't be undone.`}
        confirmLabel="Delete course"
        pending={pending}
        onConfirm={onDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
