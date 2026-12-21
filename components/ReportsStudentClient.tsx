"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { ArrowLeft, AlertCircle } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { swrFetcher, type ApiError } from "@/lib/api";
import { StudentBottomNav } from "@/components/StudentBottomNav";

interface ResultsResponse {
  role: "STUDENT";
  student: {
    name: string;
    rollNo: string;
    classLevel: string;
    stream: string | null;
    batchName: string;
  };
  term1: {
    rankLabel: string;
  };
  analytics: {
    overallAverage: number;
    overallGrade: string;
    subjectBreakdown: Array<{
      subject: string;
      scored: number;
      max: number;
      percentage: number;
      grade: string;
    }>;
    progressTrend: Array<{
      term: string;
      yourScore: number;
      classAverage: number | null;
    }>;
  };
}

export function ReportsStudentClient() {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useSWR<ResultsResponse, ApiError>(
    "/api/results",
    swrFetcher,
    { refreshInterval: 8000, revalidateOnFocus: true, shouldRetryOnError: false }
  );

  useEffect(() => {
    if (error?.status === 401) {
      router.replace("/login");
    }
  }, [error, router]);

  const analytics = data?.analytics;
  const subjects = analytics?.subjectBreakdown ?? [];
  const sortedSubjects = [...subjects].sort((a, b) => b.percentage - a.percentage);
  const strongest = sortedSubjects[0];
  const needsFocus = sortedSubjects.length > 1 ? sortedSubjects[sortedSubjects.length - 1] : null;

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-page flex flex-col relative pb-24">
        <header className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 bg-surface border-b border-border pt-[max(0.75rem,env(safe-area-inset-top))]">
          <Link
            href="/"
            aria-label="Back to Home"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-ink hover:bg-page shrink-0"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <div className="min-w-0 flex-1 text-center pr-11">
            <h1 className="text-lg font-semibold text-ink truncate">Progress Reports</h1>
          </div>
        </header>

        <main className="flex-1 p-4 space-y-4">
          {isLoading && (
            <div className="space-y-4" aria-busy="true">
              <div className="h-20 rounded-card bg-surface border border-border animate-pulse" />
              <div className="h-56 rounded-card bg-surface border border-border animate-pulse" />
              <div className="h-44 rounded-card bg-surface border border-border animate-pulse" />
            </div>
          )}

          {error && error.status !== 401 && (
            <div role="alert" className="rounded-card border border-danger bg-danger-soft p-4 space-y-2">
              <div className="flex items-start gap-2 text-sm text-ink">
                <AlertCircle className="h-4 w-4 text-danger shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error.message}</span>
              </div>
              <button
                type="button"
                onClick={() => mutate()}
                className="min-h-[44px] rounded-control bg-surface border border-border px-4 text-sm font-semibold text-ink cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {!isLoading && !error && data && analytics && (
            <>
              {/* Student Banner */}
              <div className="rounded-card border border-border bg-primary-soft/50 p-4 space-y-0.5">
                <p className="text-base font-bold text-primary">Apex Coaching Centre</p>
                <p className="text-xs text-muted">
                  Class {data.student.classLevel} · Student Analytics
                </p>
                <p className="text-xs font-medium text-ink pt-0.5">
                  {data.student.name} · {data.student.batchName}
                </p>
              </div>

              {/* Trend Chart */}
              <section className="rounded-card border border-border bg-surface p-4 shadow-card space-y-3">
                <div>
                  <h2 className="text-base font-bold text-ink">Subject-Wise & Test-Wise Analytics</h2>
                  <p className="text-xs text-muted">Term Performance Trend</p>
                </div>
                {analytics.progressTrend.length === 0 ? (
                  <p className="text-sm text-muted py-8 text-center">No exam trend data yet.</p>
                ) : (
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={analytics.progressTrend}
                        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                        <XAxis dataKey="term" tick={{ fill: "var(--color-muted)", fontSize: 11 }} />
                        <YAxis domain={[0, 100]} tick={{ fill: "var(--color-muted)", fontSize: 11 }} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: "12px" }} />
                        <Line
                          type="monotone"
                          dataKey="yourScore"
                          name="Your Score"
                          stroke="var(--color-primary)"
                          strokeWidth={2.5}
                          dot={{ r: 4 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="classAverage"
                          name="Class Average"
                          stroke="var(--color-accent)"
                          strokeWidth={2}
                          dot={{ r: 3 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </section>

              {/* Subject Breakdown */}
              <section className="rounded-card border border-border bg-surface p-4 shadow-card space-y-3">
                <h2 className="text-base font-bold text-ink">Subject Performance</h2>
                {subjects.length === 0 ? (
                  <p className="text-sm text-muted py-4 text-center">No subject scores recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {subjects.map((sub) => (
                      <div key={sub.subject} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-ink">{sub.subject}</span>
                          <span className="font-bold text-primary tabular-nums">{sub.percentage}%</span>
                        </div>
                        <div className="h-2.5 w-full rounded-full bg-primary-soft overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${Math.min(100, Math.max(0, sub.percentage))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Overall Average Summary */}
              <section className="rounded-card border border-border bg-primary-soft/50 p-4 space-y-2.5">
                <p className="text-sm font-bold text-ink">Overall Average</p>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-3xl font-bold text-ink tabular-nums">
                    {Math.round(analytics.overallAverage)}%
                  </span>
                  <span className="rounded-control bg-surface border border-border px-2.5 py-1 text-xs font-semibold text-ink">
                    Grade: {analytics.overallGrade} · Batch Rank: {data.term1.rankLabel}
                  </span>
                </div>
                {strongest && (
                  <ul className="text-xs text-ink space-y-1 list-disc pl-4 pt-1">
                    <li>
                      <span className="font-semibold">Strengths:</span> Strongest performance in{" "}
                      {strongest.subject} ({strongest.percentage}%).
                    </li>
                    {needsFocus && (
                      <li>
                        <span className="font-semibold">Focus Area:</span> Extra revision recommended
                        in {needsFocus.subject} ({needsFocus.percentage}%).
                      </li>
                    )}
                  </ul>
                )}
              </section>
            </>
          )}
        </main>

        <StudentBottomNav />
      </div>
    </div>
  );
}
