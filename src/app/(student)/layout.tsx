import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { StudentSidebar } from "@/components/layout/student-sidebar";
import { StudentHeader } from "@/components/layout/student-header";
import { serverEnv } from "@/lib/env.server";
import { isAuthenticated } from "@/lib/auth/session";
import { routes } from "@/config/routes";

// The sidebar reads the current path; render at request time (no static shell).
export const instant = false;

export default async function StudentLayout({ children }: { children: ReactNode }) {
  // Protect the portal once wired to the backend; mock mode stays open for preview.
  if (serverEnv.DATA_SOURCE === "api" && !(await isAuthenticated())) {
    redirect(routes.signIn);
  }

  return (
    <div className="min-h-dvh bg-surface-alt">
      <StudentSidebar />
      <div className="flex min-h-dvh flex-col lg:ps-[260px]">
        <StudentHeader />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
