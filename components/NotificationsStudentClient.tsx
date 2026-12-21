"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import {
  ArrowLeft,
  Bell,
  AlertCircle,
  BookOpen,
  Award,
  CalendarDays,
  FileQuestion,
  CheckCheck,
} from "lucide-react";
import { apiFetch, swrFetcher, type ApiError } from "@/lib/api";
import { formatDisplayDate } from "@/lib/format";
import { StudentBottomNav } from "@/components/StudentBottomNav";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "HOMEWORK" | "EXAM" | "ATTENDANCE" | "MARKS" | "QUIZ" | "NOTICE";
  read: boolean;
  link: string | null;
  createdAt: string;
}

interface NotificationsResponse {
  unreadCount: number;
  notifications: NotificationItem[];
}

function TypeIcon({ type }: { type: NotificationItem["type"] }) {
  if (type === "HOMEWORK") return <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />;
  if (type === "QUIZ") return <FileQuestion className="h-4 w-4 text-accent-text" aria-hidden="true" />;
  if (type === "MARKS") return <Award className="h-4 w-4 text-primary" aria-hidden="true" />;
  if (type === "EXAM") return <CalendarDays className="h-4 w-4 text-accent-text" aria-hidden="true" />;
  return <Bell className="h-4 w-4 text-primary" aria-hidden="true" />;
}

export function NotificationsStudentClient() {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useSWR<NotificationsResponse, ApiError>(
    "/api/notifications",
    swrFetcher,
    { refreshInterval: 8000, revalidateOnFocus: true, shouldRetryOnError: false }
  );

  useEffect(() => {
    if (error?.status === 401) {
      router.replace("/login");
    }
  }, [error, router]);

  async function markAllRead() {
    await apiFetch("/api/notifications", {
      method: "PATCH",
      body: JSON.stringify({ markAll: true }),
    });
    await mutate();
  }

  async function openNotification(n: NotificationItem) {
    if (!n.read) {
      await apiFetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ id: n.id }),
      });
      await mutate();
    }
    if (n.link && ["/homework", "/quizzes", "/marks", "/attendance", "/timetable"].includes(n.link)) {
      router.push(n.link);
    }
  }

  const notifications = data?.notifications ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-page flex flex-col relative pb-24">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-2 px-4 py-3 bg-surface border-b border-border pt-[max(0.75rem,env(safe-area-inset-top))]">
          <Link
            href="/"
            aria-label="Back to Home"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-ink hover:bg-page shrink-0"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <h1 className="text-lg font-semibold text-ink truncate">Notifications</h1>
          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            aria-label="Mark all notifications as read"
            className="inline-flex h-[44px] items-center gap-1 rounded-control px-2.5 text-xs font-semibold text-primary hover:bg-primary-soft disabled:opacity-40 cursor-pointer"
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            <span>Read all</span>
          </button>
        </header>

        <main className="flex-1 p-4 space-y-3">
          {isLoading && (
            <div className="space-y-3" aria-busy="true">
              {[1, 2, 3].map((i) => (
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

          {!isLoading && !error && notifications.length === 0 && (
            <div className="rounded-card border border-border bg-surface p-8 text-center space-y-2 shadow-card">
              <Bell className="h-8 w-8 text-muted mx-auto" aria-hidden="true" />
              <p className="text-base font-semibold text-ink">No notifications yet</p>
              <p className="text-sm text-muted">Updates from your teachers and exams will appear here.</p>
            </div>
          )}

          {!isLoading && !error && notifications.length > 0 && (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => openNotification(n)}
                  className={`w-full text-left rounded-card border p-3.5 shadow-card flex items-start gap-3 transition-colors cursor-pointer ${
                    n.read
                      ? "border-border bg-surface"
                      : "border-primary/40 bg-primary-soft/30"
                  }`}
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-surface border border-border">
                    <TypeIcon type={n.type} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-ink truncate">{n.title}</p>
                      {!n.read && (
                        <span className="h-2 w-2 rounded-full bg-accent shrink-0" aria-label="Unread" />
                      )}
                    </div>
                    <p className="text-xs text-muted">{n.message}</p>
                    <p className="text-[11px] text-muted pt-0.5">
                      {formatDisplayDate(n.createdAt)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </main>

        <StudentBottomNav unreadCount={unreadCount} />
      </div>
    </div>
  );
}
