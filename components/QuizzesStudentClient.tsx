"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import {
  ArrowLeft,
  AlertCircle,
  FileQuestion,
  CheckCircle2,
  X,
  Clock,
} from "lucide-react";
import { apiFetch, swrFetcher, type ApiError } from "@/lib/api";
import { formatDisplayDate } from "@/lib/format";
import { StudentBottomNav } from "@/components/StudentBottomNav";

interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  marks: number;
  orderIndex: number;
  correctIndex?: number;
}

interface QuizItem {
  id: string;
  title: string;
  description: string | null;
  subject: string;
  classLevel: string;
  batchName: string;
  durationMins: number;
  status: "ACTIVE" | "UPCOMING" | "CLOSED";
  scheduledAt: string | null;
  questionCount: number;
  totalMarks: number;
  attempted: boolean;
  attempt: {
    id: string;
    score: number;
    totalMarks: number;
    percentage: number;
    classRank: string | null;
    answers: number[] | null;
    submittedAt: string;
  } | null;
  questions: QuizQuestion[];
}

interface QuizzesResponse {
  role: "STUDENT";
  quizzes: QuizItem[];
}

type FilterKey = "ALL" | "ACTIVE" | "UPCOMING" | "COMPLETED";

export function QuizzesStudentClient() {
  const router = useRouter();
  const [filter, setFilter] = useState<FilterKey>("ALL");
  const [activeQuiz, setActiveQuiz] = useState<QuizItem | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState<string | null>(null);

  const { data, error, isLoading, mutate } = useSWR<QuizzesResponse, ApiError>(
    "/api/quizzes",
    swrFetcher,
    { refreshInterval: 8000, revalidateOnFocus: true, shouldRetryOnError: false }
  );

  useEffect(() => {
    if (error?.status === 401) {
      router.replace("/login");
    }
  }, [error, router]);

  const quizzes = data?.quizzes ?? [];
  const filtered = quizzes.filter((q) => {
    if (filter === "ACTIVE") return q.status === "ACTIVE" && !q.attempted;
    if (filter === "UPCOMING") return q.status === "UPCOMING" && !q.attempted;
    if (filter === "COMPLETED") return q.attempted;
    return true;
  });

  function openQuiz(q: QuizItem) {
    setActiveQuiz(q);
    setAnswers({});
    setSubmitErr(null);
  }

  async function handleSubmitQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!activeQuiz) return;

    const answerArr = activeQuiz.questions.map((_, idx) => answers[idx]);
    if (answerArr.some((a) => a === undefined)) {
      setSubmitErr("Please select an answer for every question before submitting.");
      return;
    }

    setSubmitErr(null);
    setSubmitting(true);
    try {
      await apiFetch(`/api/quizzes/${activeQuiz.id}/attempt`, {
        method: "POST",
        body: JSON.stringify({ answers: answerArr }),
      });
      const updated = await mutate();
      const refreshed = updated?.quizzes.find((item) => item.id === activeQuiz.id) ?? null;
      setActiveQuiz(refreshed);
    } catch (err) {
      setSubmitErr(err instanceof Error ? err.message : "Could not submit quiz");
    } finally {
      setSubmitting(false);
    }
  }

  const filterTabs: Array<{ key: FilterKey; label: string }> = [
    { key: "ALL", label: "All" },
    { key: "ACTIVE", label: "Active" },
    { key: "UPCOMING", label: "Upcoming" },
    { key: "COMPLETED", label: "Completed" },
  ];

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
            <h1 className="text-lg font-semibold text-ink truncate">Quizzes & Tests</h1>
          </div>
        </header>

        <main className="flex-1 p-4 space-y-4">
          {/* Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Quiz filter">
            {filterTabs.map((t) => {
              const selected = filter === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(t.key)}
                  className={`min-h-[38px] shrink-0 rounded-full px-4 text-sm font-semibold transition-colors cursor-pointer ${
                    selected
                      ? "bg-primary text-surface"
                      : "bg-surface border border-border text-ink hover:bg-primary-soft"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {isLoading && (
            <div className="space-y-3" aria-busy="true">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-36 rounded-card bg-surface border border-border animate-pulse" />
              ))}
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

          {!isLoading && !error && filtered.length === 0 && (
            <div className="rounded-card border border-border bg-surface p-8 text-center space-y-2 shadow-card">
              <FileQuestion className="h-8 w-8 text-muted mx-auto" aria-hidden="true" />
              <p className="text-base font-semibold text-ink">No quizzes in this view</p>
              <p className="text-sm text-muted">Check another filter tab or come back later.</p>
            </div>
          )}

          {!isLoading && !error && filtered.length > 0 && (
            <div className="space-y-3">
              {filtered.map((q) => {
                const attempt = q.attempt;
                return (
                  <div
                    key={q.id}
                    className="rounded-card border border-border bg-surface p-4 shadow-card space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-bold text-ink">{q.title}</h2>
                      {attempt ? (
                        <span className="shrink-0 rounded-control bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                          Completed
                        </span>
                      ) : q.status === "ACTIVE" ? (
                        <span className="shrink-0 rounded-control bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-text">
                          Active
                        </span>
                      ) : q.status === "UPCOMING" ? (
                        <span className="shrink-0 rounded-control bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary">
                          {q.scheduledAt ? formatDisplayDate(q.scheduledAt) : "Upcoming"}
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-control bg-page border border-border px-2.5 py-0.5 text-xs font-semibold text-muted">
                          Closed
                        </span>
                      )}
                    </div>

                    {attempt ? (
                      <div className="space-y-1 text-sm">
                        <p className="font-semibold text-ink tabular-nums">
                          Score: {attempt.score}/{attempt.totalMarks} ({attempt.percentage}%)
                          {attempt.classRank ? ` · Class Rank: ${attempt.classRank}` : ""}
                        </p>
                        <p className="text-xs text-muted">
                          {q.subject} · Class {q.classLevel} · Completed on{" "}
                          {formatDisplayDate(attempt.submittedAt)}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1 text-xs text-muted">
                        <p className="text-sm text-ink">
                          {q.description || q.subject} · Class {q.classLevel}
                        </p>
                        <p className="tabular-nums">
                          Duration: {q.durationMins} Mins · {q.questionCount} Questions ({q.totalMarks}{" "}
                          Marks)
                        </p>
                      </div>
                    )}

                    {attempt ? (
                      <button
                        type="button"
                        onClick={() => openQuiz(q)}
                        className="w-full min-h-[44px] rounded-control border border-border bg-page hover:bg-primary-soft text-sm font-semibold text-primary cursor-pointer"
                      >
                        Review Answers
                      </button>
                    ) : q.status === "ACTIVE" ? (
                      <button
                        type="button"
                        onClick={() => openQuiz(q)}
                        className="w-full min-h-[44px] rounded-control bg-accent hover:opacity-95 text-sm font-semibold text-ink cursor-pointer"
                      >
                        Take Quiz
                      </button>
                    ) : (
                      <div className="w-full min-h-[40px] rounded-control bg-page border border-border flex items-center justify-center gap-1.5 text-xs font-medium text-muted">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {q.status === "UPCOMING" ? "Not open yet" : "Quiz closed"}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </main>

        <StudentBottomNav />

        {/* Quiz Runner / Review Modal */}
        {activeQuiz && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40">
            <div className="w-full max-w-[430px] rounded-t-card sm:rounded-card bg-surface border border-border p-5 shadow-card space-y-4 max-h-[92vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
                <div>
                  <p className="text-xs font-semibold text-primary">
                    {activeQuiz.subject} · {activeQuiz.totalMarks} Marks
                  </p>
                  <h2 className="text-lg font-bold text-ink mt-0.5">{activeQuiz.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveQuiz(null)}
                  aria-label="Close quiz"
                  className="h-10 w-10 inline-flex items-center justify-center rounded-control text-muted hover:bg-page cursor-pointer shrink-0"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {activeQuiz.attempt && (
                <div className="rounded-control bg-primary-soft p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                    <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      Score: {activeQuiz.attempt.score}/{activeQuiz.attempt.totalMarks} (
                      {activeQuiz.attempt.percentage}%)
                    </span>
                  </div>
                  {activeQuiz.attempt.classRank && (
                    <span className="text-xs font-semibold text-primary">
                      Rank: {activeQuiz.attempt.classRank}
                    </span>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmitQuiz} className="space-y-4">
                {submitErr && (
                  <p role="alert" className="rounded-control bg-danger-soft px-3 py-2 text-xs text-danger font-medium">
                    {submitErr}
                  </p>
                )}

                {activeQuiz.questions.map((ques, qIdx) => {
                  const chosen = activeQuiz.attempt
                    ? activeQuiz.attempt.answers?.[qIdx]
                    : answers[qIdx];

                  return (
                    <div
                      key={ques.id}
                      className="rounded-control border border-border bg-page p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-ink">
                          {qIdx + 1}. {ques.prompt}
                        </p>
                        <span className="shrink-0 text-xs text-muted tabular-nums">
                          {ques.marks}m
                        </span>
                      </div>

                      <div className="space-y-2">
                        {ques.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isCorrect =
                            activeQuiz.attempt && ques.correctIndex === optIdx;
                          const isWrongSelection =
                            activeQuiz.attempt &&
                            isSelected &&
                            ques.correctIndex !== optIdx;

                          return (
                            <label
                              key={optIdx}
                              className={`min-h-[44px] flex items-center gap-3 rounded-control border px-3 py-2 text-sm transition-colors ${
                                activeQuiz.attempt ? "cursor-default" : "cursor-pointer"
                              } ${
                                isCorrect
                                  ? "border-primary bg-primary-soft text-primary font-semibold"
                                  : isWrongSelection
                                    ? "border-danger bg-danger-soft text-danger font-semibold"
                                    : isSelected
                                      ? "border-primary bg-primary-soft text-ink font-medium"
                                      : "border-border bg-surface text-ink"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`q-${ques.id}`}
                                disabled={Boolean(activeQuiz.attempt)}
                                checked={isSelected}
                                onChange={() =>
                                  setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                                }
                                className="h-4 w-4 accent-primary shrink-0"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {!activeQuiz.attempt && (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[44px] rounded-control bg-accent hover:opacity-95 text-sm font-semibold text-ink cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Submit Quiz"}
                  </button>
                )}
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
