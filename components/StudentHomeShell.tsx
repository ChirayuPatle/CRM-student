"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import {
  Bell,
  LogOut,
  AlertCircle,
  CalendarCheck,
  Award,
  FileQuestion,
  BookOpen,
  CalendarClock,
  TrendingUp,
  Atom,
  Calculator,
  FlaskConical,
  BookText,
} from "lucide-react";
import { apiFetch, swrFetcher, type ApiError } from "@/lib/api";
import { formatDisplayDate, formatTime12 } from "@/lib/format";
import { ApexLogo } from "@/components/ApexLogo";
import { StudentBottomNav } from "@/components/StudentBottomNav";

interface StudentDashboardResponse {
  role: "STUDENT" | "ADMIN";
  student?: {
    id: string;
    name: string;
    rollNo: string;
    classLevel: string;
    stream: string | null;
    batch: { id: string; name: string; classLevel: string; stream: string | null; room: string | null };
  };
  counts?: {
    pendingHomework: number;
    overdueHomework: number;
    unreadNotifications: number;
    activeQuizzes: number;
  };
  attendance?: { present: number; total: number; percentage: number };
  overallAverage?: number;
  latestNotice?: {
    id: string;
    title: string;
    message: string;
    type: string;
    read: boolean;
  } | null;
  nextExam?: {
    id: string;
    title: string;
    date: string;
    startTime: string | null;
    venue: string | null;
  } | null;
  todaySchedule?: Array<{
    id: string;
    subject: string;
    startTime: string;
    endTime: string;
    room: string | null;
    batchName: string;
    teacherName: string;
  }>;
}

function SubjectIcon({ subject }: { subject: string }) {
  const s = subject.toLowerCase();
  if (s.includes("phys")) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
        <Atom className="h-5 w-5" aria-hidden="true" />
      </div>
    );
  }
  if (s.includes("math")) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-accent-soft text-accent-text">
        <Calculator className="h-5 w-5" aria-hidden="true" />
      </div>
    );
  }
  if (s.includes("chem")) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
        <FlaskConical className="h-5 w-5" aria-hidden="true" />
      </div>
    );
  }
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
      <BookText className="h-5 w-5" aria-hidden="true" />
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning,";
  if (hour < 17) return "Good afternoon,";
  return "Good evening,";
}

export function StudentHomeShell() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const { data, error, isLoading, mutate } = useSWR<StudentDashboardResponse, ApiError>(
    "/api/dashboard",
    swrFetcher,
    { refreshInterval: 8000, revalidateOnFocus: true, shouldRetryOnError: false }
  );

  useEffect(() => {
    if (error?.status === 401) {
      router.replace("/login");
    }
  }, [error, router]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      await mutate(undefined, { revalidate: false });
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const student = data?.student;
  const counts = data?.counts;
  const unread = counts?.unreadNotifications ?? 0;

  const quickActions = [
    {
      label: "Attendance",
      icon: CalendarCheck,
      href: "/attendance",
      ready: true,
      sub: data?.attendance ? `${Math.round(data.attendance.percentage)}%` : "View ring",
      tone: "primary" as const,
    },
    {
      label: "Marks",
      icon: Award,
      href: "/marks",
      ready: true,
      sub: data?.overallAverage !== undefined ? `${data.overallAverage}% avg` : "Report card",
      tone: "primary" as const,
    },
    {
      label: "Quizzes",
      icon: FileQuestion,
      href: "/quizzes",
      ready: true,
      sub: counts?.activeQuizzes ? `${counts.activeQuizzes} Active` : "View quizzes",
      tone: "accent" as const,
    },
    {
      label: "Homework",
      icon: BookOpen,
      href: "/homework",
      ready: true,
      sub: counts?.pendingHomework ? `${counts.pendingHomework} Pending` : "All caught up",
      tone: counts?.pendingHomework ? ("danger" as const) : ("primary" as const),
    },
    {
      label: "Timetable",
      icon: CalendarClock,
      href: "/timetable",
      ready: true,
      sub: "View classes",
      tone: "primary" as const,
    },
    {
      label: "Reports",
      icon: TrendingUp,
      href: "/reports",
      ready: true,
      sub: "Analytics",
      tone: "primary" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-page flex flex-col relative pb-24">
        <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-2.5 bg-surface border-b border-border pt-[max(0.625rem,env(safe-area-inset-top))]">
          <div className="flex items-center gap-2 min-w-0">
            <ApexLogo compact />
            <span className="text-sm font-semibold text-primary truncate">
              Apex Coaching Centre
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Link
              href="/notifications"
              aria-label={unread > 0 ? `${unread} unread notifications` : "Notifications"}
              className="relative inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-ink hover:bg-page"
            >
              <Bell className="h-5 w-5" aria-hidden="true" />
              {unread > 0 && (
                <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-accent" />
              )}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Log out"
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-muted hover:text-danger hover:bg-danger-soft cursor-pointer disabled:opacity-60"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 space-y-5">
          {isLoading && (
            <div className="space-y-4" aria-busy="true" aria-label="Loading student home">
              <div className="h-20 rounded-card bg-surface border border-border animate-pulse" />
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-24 rounded-card bg-surface border border-border animate-pulse" />
                ))}
              </div>
              <div className="h-28 rounded-card bg-surface border border-border animate-pulse" />
            </div>
          )}

          {error && error.status !== 401 && (
            <div role="alert" className="rounded-card border border-danger bg-danger-soft p-4 text-sm text-ink space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-danger shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-danger">Could not load your home screen</p>
                  <p className="mt-0.5">{error.message}</p>
                </div>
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

          {data?.role === "ADMIN" && (
            <div role="alert" className="rounded-card border border-border bg-accent-soft p-4 space-y-3">
              <p className="text-sm font-semibold text-accent-text">Admin session detected</p>
              <p className="text-sm text-ink">
                This mobile app is for students. Sign out and log in with a student account.
              </p>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[44px] w-full rounded-control bg-accent px-4 text-sm font-semibold text-ink cursor-pointer"
              >
                Sign out
              </button>
            </div>
          )}

          {student && (
            <>
              {/* Greeting */}
              <section className="flex items-center gap-3.5 pt-1">
                <div
                  aria-label={`Avatar for ${student.name}`}
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-soft text-base font-semibold text-primary border border-border"
                >
                  {student.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-muted">{getGreeting()}</p>
                  <h1 className="text-2xl font-semibold text-ink leading-tight truncate">
                    {student.name.split(" ")[0]}
                  </h1>
                  <p className="mt-0.5 text-xs text-muted inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                    Class {student.classLevel} · {student.batch.name}
                  </p>
                </div>
              </section>

              {/* Quick Actions 2x3 Grid */}
              <section aria-labelledby="quick-actions-heading" className="space-y-3">
                <h2 id="quick-actions-heading" className="text-base font-semibold text-ink">
                  Quick Actions
                </h2>
                <div className="grid grid-cols-3 gap-3">
                  {quickActions.map((action) => {
                    const Icon = action.icon;
                    const iconColor =
                      action.tone === "accent" || action.tone === "danger"
                        ? "text-accent-text"
                        : "text-primary";
                    const cardInner = (
                      <>
                        <Icon className={`h-6 w-6 ${iconColor}`} aria-hidden="true" />
                        <span className="text-xs font-semibold text-ink">{action.label}</span>
                        <span
                          className={`text-[11px] leading-tight text-center ${
                            action.tone === "danger" ? "text-danger font-medium" : "text-muted"
                          }`}
                        >
                          {action.sub}
                        </span>
                      </>
                    );

                    if (action.ready) {
                      return (
                        <Link
                          key={action.label}
                          href={action.href}
                          className="min-h-[96px] rounded-card border border-border bg-surface p-2.5 shadow-card flex flex-col items-center justify-center gap-1.5 hover:bg-primary-soft transition-colors"
                        >
                          {cardInner}
                        </Link>
                      );
                    }

                    return (
                      <div
                        key={action.label}
                        aria-disabled="true"
                        className="min-h-[96px] rounded-card border border-border bg-surface p-2.5 shadow-card flex flex-col items-center justify-center gap-1.5 opacity-85"
                      >
                        {cardInner}
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Important Notice Banner */}
              {(data.latestNotice || data.nextExam) && (
                <section
                  aria-label="Important notice"
                  className="rounded-card border border-border bg-surface p-3.5 shadow-card flex items-start gap-2.5"
                >
                  <AlertCircle className="h-4 w-4 text-accent-text shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-ink">
                    <span className="font-semibold text-accent-text">Important Notice: </span>
                    {data.latestNotice
                      ? `${data.latestNotice.title} — ${data.latestNotice.message}`
                      : `${data.nextExam!.title} on ${formatDisplayDate(data.nextExam!.date)}`}
                  </p>
                </section>
              )}

              {/* Today's Schedule */}
              <section aria-labelledby="today-schedule-heading" className="space-y-3">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <h2 id="today-schedule-heading" className="text-base font-semibold text-ink">
                      Today&apos;s Schedule
                    </h2>
                    <p className="text-xs text-muted tabular-nums">
                      {data.todaySchedule?.length ?? 0}{" "}
                      {data.todaySchedule?.length === 1 ? "Class" : "Classes"} Today
                    </p>
                  </div>
                  <Link
                    href="/timetable"
                    className="text-xs font-semibold text-primary hover:underline min-h-[32px] inline-flex items-center"
                  >
                    Full timetable
                  </Link>
                </div>

                {!data.todaySchedule?.length ? (
                  <div className="rounded-card border border-border bg-surface p-5 shadow-card text-center space-y-1">
                    <p className="text-sm font-medium text-ink">No classes scheduled today</p>
                    <p className="text-xs text-muted">
                      Open Timetable to view your weekly batch schedule.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {data.todaySchedule.map((slot) => (
                      <li
                        key={slot.id}
                        className="rounded-card border border-border bg-surface p-3.5 shadow-card flex items-start gap-3"
                      >
                        <SubjectIcon subject={slot.subject} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-ink truncate">
                              Class {student.classLevel} {slot.subject}
                            </p>
                            {slot.room && (
                              <span className="text-xs text-muted shrink-0">{slot.room}</span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-muted tabular-nums">
                            {formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}
                          </p>
                          <p className="mt-0.5 text-xs text-muted truncate">
                            {slot.batchName} · {slot.teacherName}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </main>

        <StudentBottomNav unreadCount={unread} />
      </div>
    </div>
  );
}
