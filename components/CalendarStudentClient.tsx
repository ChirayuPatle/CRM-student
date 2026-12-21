"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { ArrowLeft, ChevronLeft, ChevronRight, AlertCircle, CalendarDays } from "lucide-react";
import { swrFetcher, type ApiError } from "@/lib/api";
import { formatTime12 } from "@/lib/format";
import { StudentBottomNav } from "@/components/StudentBottomNav";

interface ExamItem {
  id: string;
  title: string;
  term: string;
  type: "EXAM" | "MOCK" | "QUIZ";
  classLevel: string;
  subject: string;
  date: string;
  startTime: string | null;
  endTime: string | null;
  venue: string | null;
  maxMarks: number;
  batchName: string;
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function CalendarStudentClient() {
  const router = useRouter();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-indexed

  const { data, error, isLoading, mutate } = useSWR<{ exams: ExamItem[] }, ApiError>(
    "/api/exams",
    swrFetcher,
    { refreshInterval: 8000, revalidateOnFocus: true, shouldRetryOnError: false }
  );

  useEffect(() => {
    if (error?.status === 401) {
      router.replace("/login");
    }
  }, [error, router]);

  const exams = data?.exams ?? [];

  // Map YYYY-MM-DD -> ExamItem[]
  const examsByDate = new Map<string, ExamItem[]>();
  for (const e of exams) {
    const arr = examsByDate.get(e.date) ?? [];
    arr.push(e);
    examsByDate.set(e.date, arr);
  }

  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array(firstDow).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function prevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const upcoming = exams.filter((e) => e.date >= todayStr);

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
            <h1 className="text-lg font-semibold text-ink truncate">Exam Calendar</h1>
          </div>
        </header>

        <main className="flex-1 p-4 space-y-5">
          {/* Month Grid */}
          <section className="rounded-card border border-border bg-surface p-4 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Previous month"
                className="h-10 w-10 inline-flex items-center justify-center rounded-control text-ink hover:bg-page cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <h2 className="text-base font-bold text-ink">
                {MONTH_NAMES[month]} {year}
              </h2>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Next month"
                className="h-10 w-10 inline-flex items-center justify-center rounded-control text-ink hover:bg-page cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-muted">
              {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1 text-center text-sm tabular-nums">
              {cells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} />;
                const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const dayExams = examsByDate.get(iso) ?? [];
                const hasMock = dayExams.some((e) => e.type === "MOCK" || e.type === "QUIZ");
                const hasExam = dayExams.some((e) => e.type === "EXAM");
                const isToday = iso === todayStr;

                return (
                  <div key={iso} className="flex flex-col items-center justify-center py-0.5">
                    <span
                      className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-medium ${
                        hasExam
                          ? "bg-primary text-surface font-bold"
                          : hasMock
                            ? "bg-accent text-ink font-bold"
                            : isToday
                              ? "border border-primary text-primary font-bold"
                              : "text-ink"
                      }`}
                    >
                      {day}
                    </span>
                    {dayExams.length > 0 && (
                      <span className="h-1 w-1 rounded-full bg-primary mt-0.5" aria-hidden="true" />
                    )}
                  </div>
                );
              })}
            </div>

            <p className="text-center text-xs text-muted pt-1">
              <span className="inline-block h-2 w-2 rounded-full bg-primary mr-1.5 align-middle" />
              Test date
            </p>
          </section>

          {/* Upcoming Agenda */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-ink">Upcoming Agenda</h2>

            {isLoading && (
              <div className="space-y-2.5" aria-busy="true">
                {[1, 2].map((i) => (
                  <div key={i} className="h-20 rounded-card bg-surface border border-border animate-pulse" />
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

            {!isLoading && !error && upcoming.length === 0 && (
              <div className="rounded-card border border-border bg-surface p-6 text-center space-y-1.5 shadow-card">
                <CalendarDays className="h-7 w-7 text-muted mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-ink">No upcoming exams</p>
                <p className="text-xs text-muted">Scheduled tests will appear here automatically.</p>
              </div>
            )}

            {!isLoading && !error && upcoming.length > 0 && (
              <div className="space-y-2.5">
                {upcoming.map((e) => {
                  const [, mStr, dStr] = e.date.split("-");
                  const mLabel = SHORT_MONTHS[Number(mStr) - 1] ?? mStr;
                  const isMock = e.type === "MOCK" || e.type === "QUIZ";

                  return (
                    <div
                      key={e.id}
                      className="rounded-card border border-border bg-surface p-3.5 shadow-card flex items-center gap-3"
                    >
                      <div
                        className={`h-12 w-12 shrink-0 rounded-control flex flex-col items-center justify-center leading-tight ${
                          isMock
                            ? "bg-accent-soft text-accent-text"
                            : "bg-primary-soft text-primary"
                        }`}
                      >
                        <span className="text-base font-bold tabular-nums">{Number(dStr)}</span>
                        <span className="text-[11px] font-semibold uppercase">{mLabel}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-ink truncate">{e.title}</p>
                        <p className="text-xs text-muted truncate mt-0.5">
                          {e.startTime ? `${formatTime12(e.startTime)}${e.endTime ? ` – ${formatTime12(e.endTime)}` : ""}` : e.subject}
                          {e.venue ? ` · ${e.venue}` : ""}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-control px-2 py-1 text-[11px] font-semibold ${
                          isMock
                            ? "bg-accent-soft text-accent-text"
                            : "bg-primary-soft text-primary"
                        }`}
                      >
                        {e.type === "MOCK" ? "Board Mock" : e.type === "QUIZ" ? "Quiz" : "Term Test"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </main>

        <StudentBottomNav />
      </div>
    </div>
  );
}
