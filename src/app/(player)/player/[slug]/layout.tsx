import type { ReactNode } from "react";
import { getPlayerCourse, getCurriculum } from "@/features/player/data";
import { PlayerHeader } from "@/features/player/components/player-header";
import { CurriculumSidebar } from "@/features/player/components/curriculum-sidebar";

// The curriculum sidebar reads the current path; render at request time.
export const instant = false;

export default async function PlayerLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [course, curriculum] = await Promise.all([getPlayerCourse(slug), getCurriculum(slug)]);
  return (
    <div className="flex min-h-dvh flex-col bg-surface-alt">
      <PlayerHeader
        course={course}
        modules={curriculum.modules}
        currentId={curriculum.currentId}
      />
      <div className="flex flex-1">
        <CurriculumSidebar
          slug={course.slug}
          modules={curriculum.modules}
          currentId={curriculum.currentId}
        />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
