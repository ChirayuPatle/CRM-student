"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import {
  ArrowLeft,
  AlertCircle,
  Atom,
  Calculator,
  FlaskConical,
  BookText,
  Trophy,
  TrendingUp,
  TrendingDown,
  ClipboardList,
} from "lucide-react";
import { swrFetcher, type ApiError } from "@/lib/api";
import { formatDisplayDate } from "@/lib/format";
import { StudentBottomNav } from "@/components/StudentBottomNav";

interface StudentMarksResponse {
  role: "STUDENT";
  student: {
    name: string;
    rollNo: string;
    classLevel: string;
    stream: string | null;
    batchName: string;
  };
  term1: {
    subjects: Array<{
      id: string;
      subject: string;
      examTitle: string;
      marksObtained: number;
      maxMarks: number;
      percentage: number;
      grade: string;
    }>;
    total: number;
    max: number;
    percentage: number;
    grade: string;
    rank: number | null;
    rankLabel: string;
    batchSize: number;
  };
  previousResults: Array<{
    term: string;
    date: string;
    scored: number;
    max: number;
    percentage: number;
    delta: number | null;
  }>;
  quizResults: Array<{
    id: string;
    title: string;
    subject: string;
    date: string;
    marksObtained: number;
    maxMarks: number;
    percentage: number;
  }>;
}

function SubjectIcon({ subject }: { subject: string }) {
  const s = subject.toLowerCase();
  if (s.includes("phys")) return <Atom className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />;
  if (s.includes("math")) return <Calculator className="h-4 w-4 text-accent-text shrink-0" aria-hidden="true" />;
  if (s.includes("chem")) return <FlaskConical className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />;
  return <BookText className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />;
}

export function MarksStudentClient() {
  const router = useRouter();

  const { data, error, isLoading, mutate } = useSWR<StudentMarksResponse, ApiError>(
    "/api/results",
    swrFetcher,
    { refreshInterval: 8000, revalidateOnFocus: true, shouldRetryOnError: false }
  );

  useEffect(() => {
    if (error?.status === 401) router.replace("/login");
  }, [error, router]);

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-page flex flex-col pb-24">
        <header className="sticky top-0 z-20 flex items-center gap-2 px-3 py-2.5 bg-surface border-b border-border pt-[max(0.625rem,env(safe-area-inset-top))]">
          <Link href="/" aria-label="Back to home" className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-ink hover:bg-page">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-ink leading-tight">Marks &amp; Results</h1>
            {data?.student && (
              <p className="text-xs text-muted truncate">
                {data.student.name} · Class {data.student.classLevel}
                {data.student.stream ? ` ${data.student.stream}` : ""}
              </p>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 space-y-5">
          {isLoading ? (
            <div className="space-y-4" aria-busy="true">
              <div className="h-56 rounded-card bg-surface border border-border animate-pulse" />
              <div className="h-44 rounded-card bg-surface border border-border animate-pulse" />
            </div>
          ) : error && error.status !== 401 ? (
            <div role="alert" className="rounded-card border border-danger bg-danger-soft p-4 space-y-2 text-sm">
              <p className="font-semibold text-danger inline-flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                Could not load marks
              </p>
              <p className="text-ink">{error.message}</p>
              <button type="button" onClick={() => mutate()} className="min-h-[44px] rounded-control border border-border bg-surface px-4 font-semibold cursor-pointer">
                Retry
              </button>
            </div>
          ) : data ? (
            <>
              {/* Term-1 Report Card */}
              <section aria-labelledby="term1-heading" className="space-y-2.5">
                <h2 id="term1-heading" className="text-base font-semibold text-ink border-b-2 border-primary inline-block pb-0.5">
                  Term-1 Report Card
                </h2>

                <div className="rounded-card border border-border bg-surface shadow-card overflow-hidden">
                  {data.term1.subjects.length === 0 ? (
                    <p className="p-5 text-sm text-muted">No Term-1 marks published yet.</p>
                  ) : (
                    <>
                      <div className="p-4 space-y-4">
                        {data.term1.subjects.map((subj) => (
                          <div key={subj.id} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="inline-flex items-center gap-2 font-medium text-ink">
                                <SubjectIcon subject={subj.subject} />
                                {subj.subject}
                              </span>
                              <span className="font-semibold text-ink tabular-nums">
                                {subj.marksObtained}/{subj.maxMarks} ({subj.grade})
                              </span>
                            </div>
                            <div
                              role="progressbar"
                              aria-valuenow={Math.round(subj.percentage)}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-label={`${subj.subject} score`}
                              className="h-2.5 w-full rounded-full bg-primary-soft overflow-hidden"
                            >
                              <div
                                className="h-full rounded-full bg-primary transition-all"
                                style={{ width: `${Math.min(100, Math.max(0, subj.percentage))}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="px-4 py-3 bg-primary-soft flex items-center justify-between border-t border-border">
                        <span className="text-sm font-semibold text-ink">Total:</span>
                        <span className="text-sm font-semibold text-ink tabular-nums">
                          {data.term1.total}/{data.term1.max} ({data.term1.percentage}%)
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {/* Class Rank */}
                <div className="rounded-card border border-border bg-surface p-4 shadow-card flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                    <Trophy className="h-4 w-4 text-accent-text" aria-hidden="true" />
                    Class Rank
                  </span>
                  <span className="inline-flex items-center rounded-control bg-accent-soft px-3 py-1 text-sm font-semibold text-accent-text tabular-nums">
                    {data.term1.rankLabel}
                    {data.term1.batchSize > 0 ? ` of ${data.term1.batchSize}` : ""}
                  </span>
                </div>
              </section>

              {/* Previous Results */}
              <section aria-labelledby="prev-results-heading" className="space-y-2.5">
                <h2 id="prev-results-heading" className="text-base font-semibold text-ink border-b-2 border-accent inline-block pb-0.5">
                  Previous Results
                </h2>

                <div className="rounded-card border border-border bg-surface shadow-card divide-y divide-border">
                  {data.previousResults.length === 0 ? (
                    <p className="p-5 text-sm text-muted">No previous exam results yet.</p>
                  ) : (
                    data.previousResults.map((row) => (
                      <div key={row.term} className="p-4 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ClipboardList className="h-4 w-4 text-accent-text shrink-0" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-ink truncate">{row.term}</p>
                            <p className="text-xs text-muted">{formatDisplayDate(row.date)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-sm font-semibold text-ink tabular-nums">
                            {row.percentage}%
                          </span>
                          {row.delta !== null && (
                            <span
                              className={`inline-flex items-center gap-0.5 rounded-control px-2 py-0.5 text-xs font-semibold tabular-nums ${
                                row.delta >= 0
                                  ? "bg-primary-soft text-primary"
                                  : "bg-danger-soft text-danger"
                              }`}
                            >
                              {row.delta >= 0 ? (
                                <TrendingUp className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <TrendingDown className="h-3 w-3" aria-hidden="true" />
                              )}
                              {row.delta >= 0 ? `+${row.delta}%` : `${row.delta}%`}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>

              {/* Recent Quiz Results */}
              {data.quizResults.length > 0 && (
                <section aria-labelledby="quiz-results-heading" className="space-y-2.5">
                  <h2 id="quiz-results-heading" className="text-base font-semibold text-ink">
                    Quiz Scores
                  </h2>
                  <div className="rounded-card border border-border bg-surface shadow-card divide-y divide-border">
                    {data.quizResults.map((q) => (
                      <div key={q.id} className="p-4 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-ink truncate">{q.title}</p>
                          <p className="text-xs text-muted">
                            {q.subject} · {formatDisplayDate(q.date)}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-primary tabular-nums shrink-0">
                          {q.marksObtained}/{q.maxMarks} ({Math.round(q.percentage)}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : null}
        </main>

        <StudentBottomNav />
      </div>
    </div>
  );
}
