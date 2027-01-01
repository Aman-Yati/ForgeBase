"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const MAX_AUTOMATIC_RETRIES = 36;
const RETRY_DELAY_MS = 5000;

export default function DashboardUnavailable() {
  const router = useRouter();
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (attempts >= MAX_AUTOMATIC_RETRIES) return;

    const timer = window.setTimeout(() => {
      setAttempts((current) => current + 1);
      router.refresh();
    }, RETRY_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [attempts, router]);

  function retryNow() {
    setAttempts((current) => current + 1);
    router.refresh();
  }

  return (
    <section className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
      <div className="max-w-md">
        <h1 className="text-xl font-semibold text-white">
          Dashboard data is temporarily unavailable
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          The service may be starting after a period of inactivity. We’ll retry
          automatically, or you can try again now.
        </p>
      </div>
      <button
        type="button"
        onClick={retryNow}
        className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
      >
        <RefreshCw size={16} aria-hidden="true" />
        Try again
      </button>
      <p className="text-xs text-zinc-500" aria-live="polite">
        {attempts < MAX_AUTOMATIC_RETRIES
          ? `Checking again automatically (${attempts}/${MAX_AUTOMATIC_RETRIES})`
          : "Automatic retries stopped. Try again when the service is available."}
      </p>
    </section>
  );
}