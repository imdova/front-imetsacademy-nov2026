"use client";

import { useEffect } from "react";
import { logger } from "@/lib/logger";
import { ErrorState } from "@/components/shared/error-state";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error("Dashboard page error", error);
  }, [error]);

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <ErrorState
        title="We couldn't load this page"
        description="An unexpected error occurred. Please try again, or refresh if the problem persists."
        onRetry={reset}
      />
    </div>
  );
}
