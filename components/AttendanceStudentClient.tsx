"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { swrFetcher, type ApiError } from "@/lib/api";
import { formatDisplayDate } from "@/lib/format";
import { StudentBottomNav } from "@/components/StudentBottomNav";

interface StudentAttendanceResponse {
  role: "STUDENT";
  summary: {
    present: number;
    absent: number;
    total: number;
    percentage: number;
  };
  history: Array<{
    id: string;
    date: string;
    status: "PRESENT" | "ABSENT";
    subject: string;
    startTime: string;
    endTime: string;
    batchName: string;
  }>;
}

function LargeRing({ percentage, present, total }: { percentage: number; present: number; total: number }) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const r = 74;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div
      className="relative flex items-center justify-center mx-auto my-2"
      role="img"
      aria-label={`Overall attendance ${Math.round(percentage)} percent, ${present} of ${total} classes present`}
    >
      <svg width="184" height="184" viewBox="0 0 184 184">
        <circle cx="92" cy="92" r={r} fill="none" stroke="var(--color-primary-soft)" strokeWidth="16" />
        <circle
          cx="92"
          cy="92"
          r={r}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 92 92)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="text-4xl font-semibold text-ink tabular-nums">
          {Math.round(percentage)}%
        </p>
        <p className="text-xs text-muted mt-0.5">Overall Attendance</p>
        <p className="text-xs text-primary font-medium tabular-nums mt-0.5">
          {present} of {total} classes
        </p>
      </div>
    </div>
  );
}

export function AttendanceStudentClient() {
  const router = useRouter();
  const [showAll, setShowAll] = useState(false);

  const { data, error, isLoading, mutate } = useSWR<StudentAttendanceResponse, ApiError>(
    "/api/attendance",
    swrFetcher,
    { refreshInterval: 8000, revalidateOnFocus: true, shouldRetryOnError: false }
  );

  useEffect(() => {
    if (error?.status === 401) router.replace("/login");
  }, [error, router]);

  const summary = data?.summary;
  const history = data?.history ?? [];
  const visibleHistory = showAll ? history : history.slice(0, 6);

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-page flex flex-col pb-24">
        <header className="sticky top-0 z-20 flex items-center gap-2 px-3 py-2.5 bg-surface border-b border-border pt-[max(0.625rem,env(safe-area-inset-top))]">
          <Link href="/" aria-label="Back to home" className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-ink hover:bg-page">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <h1 className="text-lg font-semibold text-ink">Attendance</h1>
        </header>

        <main className="flex-1 p-4 space-y-4">
          {isLoading ? (
            <div className="space-y-4" aria-busy="true">
              <div className="h-60 rounded-card bg-surface border border-border animate-pulse" />
              <div className="h-36 rounded-card bg-surface border border-border animate-pulse" />
            </div>
          ) : error && error.status !== 401 ? (
            <div role="alert" className="rounded-card border border-danger bg-danger-soft p-4 space-y-2 text-sm">
              <p className="font-semibold text-danger inline-flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                Could not load attendance
              </p>
              <p className="text-ink">{error.message}</p>
              <button type="button" onClick={() => mutate()} className="min-h-[44px] rounded-control border border-border bg-surface px-4 font-semibold cursor-pointer">
                Retry
              </button>
            </div>
          ) : summary ? (
            <>
              <section className="rounded-card border border-border bg-surface p-5 shadow-card text-center">
                <LargeRing percentage={summary.percentage} present={summary.present} total={summary.total} />
              </section>

              <section aria-labelledby="att-details-heading" className="rounded-card border border-border bg-surface p-4 shadow-card space-y-3">
                <h2 id="att-details-heading" className="text-base font-semibold text-ink">Details</h2>
                <ul className="divide-y divide-border text-sm">
                  <li className="py-2.5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-ink">
                      <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
                      Present
                    </span>
                    <span className="font-semibold text-ink tabular-nums">{summary.present}</span>
                  </li>
                  <li className="py-2.5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-ink">
                      <span className="h-2.5 w-2.5 rounded-full bg-danger" aria-hidden="true" />
                      Absent
                    </span>
                    <span className="font-semibold text-ink tabular-nums">{summary.absent}</span>
                  </li>
                  <li className="py-2.5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-ink">
                      <span className="h-2.5 w-2.5 rounded-full bg-ink" aria-hidden="true" />
                      Total Classes
                    </span>
                    <span className="font-semibold text-ink tabular-nums">{summary.total}</span>
                  </li>
                </ul>
              </section>

              <section aria-labelledby="att-history-heading" className="rounded-card border border-border bg-surface p-4 shadow-card space-y-3">
                <h2 id="att-history-heading" className="text-base font-semibold text-ink">
                  Recent History
                </h2>
                {history.length === 0 ? (
                  <p className="text-sm text-muted py-2">No attendance records yet.</p>
                ) : (
                  <>
                    <ul className="divide-y divide-border text-sm">
                      {visibleHistory.map((row) => (
                        <li key={row.id} className="py-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-medium text-ink">{formatDisplayDate(row.date)}</p>
                            <p className="text-xs text-muted truncate">{row.subject}</p>
                          </div>
                          <span
                            className={`shrink-0 rounded-control px-2.5 py-1 text-xs font-semibold ${
                              row.status === "PRESENT"
                                ? "bg-primary-soft text-primary"
                                : "bg-danger-soft text-danger"
                            }`}
                          >
                            {row.status === "PRESENT" ? "Present" : "Absent"}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {history.length > 6 && (
                      <button
                        type="button"
                        onClick={() => setShowAll((prev) => !prev)}
                        className="w-full min-h-[44px] rounded-control bg-primary text-sm font-semibold text-surface hover:bg-primary-hover cursor-pointer"
                      >
                        {showAll ? "Show Less" : `View Attendance History (${history.length})`}
                      </button>
                    )}
                  </>
                )}
              </section>
            </>
          ) : null}
        </main>

        <StudentBottomNav />
      </div>
    </div>
  );
}
