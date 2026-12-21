"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import {
  ArrowLeft,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  X,
  Send,
} from "lucide-react";
import { apiFetch, swrFetcher, type ApiError } from "@/lib/api";
import { formatDisplayDate } from "@/lib/format";
import { StudentBottomNav } from "@/components/StudentBottomNav";

interface AssignmentItem {
  id: string;
  title: string;
  description: string | null;
  subject: string;
  classLevel: string;
  batchName: string;
  stream: string | null;
  dueDate: string;
  assignedDate: string;
  maxMarks: number;
  isOverdue: boolean;
  submission: {
    id: string;
    content: string;
    attachmentUrl: string | null;
    status: "SUBMITTED" | "GRADED";
    marksAwarded: number | null;
    feedback: string | null;
    submittedAt: string;
  } | null;
}

interface AssignmentsResponse {
  role: "STUDENT";
  student: {
    classLevel: string;
    batchName: string;
    stream: string | null;
  };
  assignments: AssignmentItem[];
}

function getDueLabel(dueDate: string, isOverdue: boolean): string {
  if (isOverdue) return "Overdue";
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const tom = new Date(now);
  tom.setDate(tom.getDate() + 1);
  const tomStr = `${tom.getFullYear()}-${String(tom.getMonth() + 1).padStart(2, "0")}-${String(tom.getDate()).padStart(2, "0")}`;
  if (dueDate === todayStr) return "Due Today";
  if (dueDate === tomStr) return "Due Tomorrow";
  return `Due ${formatDisplayDate(dueDate)}`;
}

export function HomeworkStudentClient() {
  const router = useRouter();
  const [tab, setTab] = useState<"PENDING" | "COMPLETED">("PENDING");
  const [selected, setSelected] = useState<AssignmentItem | null>(null);
  const [content, setContent] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitErr, setSubmitErr] = useState<string | null>(null);

  const { data, error, isLoading, mutate } = useSWR<AssignmentsResponse, ApiError>(
    "/api/assignments",
    swrFetcher,
    { refreshInterval: 8000, revalidateOnFocus: true, shouldRetryOnError: false }
  );

  useEffect(() => {
    if (error?.status === 401) {
      router.replace("/login");
    }
  }, [error, router]);

  const all = data?.assignments ?? [];
  const pending = all.filter((a) => !a.submission);
  const completed = all.filter((a) => Boolean(a.submission));
  const list = tab === "PENDING" ? pending : completed;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSubmitErr(null);
    setSubmitting(true);
    try {
      await apiFetch("/api/submissions", {
        method: "POST",
        body: JSON.stringify({
          assignmentId: selected.id,
          content,
          attachmentUrl: attachmentUrl.trim() || null,
        }),
      });
      setSelected(null);
      setContent("");
      setAttachmentUrl("");
      setTab("COMPLETED");
      await mutate();
    } catch (err) {
      setSubmitErr(err instanceof Error ? err.message : "Could not submit homework");
    } finally {
      setSubmitting(false);
    }
  }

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
            <h1 className="text-lg font-semibold text-ink truncate">Homework & Assignments</h1>
            <p className="text-xs text-muted truncate">
              {data?.student
                ? `Apex Coaching Centre · Class ${data.student.classLevel}`
                : "Apex Coaching Centre"}
            </p>
          </div>
        </header>

        <main className="flex-1 p-4 space-y-4">
          {/* Segmented Control */}
          <div
            role="tablist"
            aria-label="Homework status"
            className="grid grid-cols-2 rounded-card border border-border bg-surface p-1 shadow-card"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "PENDING"}
              onClick={() => setTab("PENDING")}
              className={`min-h-[44px] rounded-control text-sm font-semibold transition-colors cursor-pointer tabular-nums ${
                tab === "PENDING"
                  ? "bg-primary text-surface"
                  : "text-muted hover:text-ink"
              }`}
            >
              Pending ({pending.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "COMPLETED"}
              onClick={() => setTab("COMPLETED")}
              className={`min-h-[44px] rounded-control text-sm font-semibold transition-colors cursor-pointer tabular-nums ${
                tab === "COMPLETED"
                  ? "bg-primary text-surface"
                  : "text-muted hover:text-ink"
              }`}
            >
              Completed ({completed.length})
            </button>
          </div>

          {isLoading && (
            <div className="space-y-3" aria-busy="true">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 rounded-card bg-surface border border-border animate-pulse" />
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

          {!isLoading && !error && list.length === 0 && (
            <div className="rounded-card border border-border bg-surface p-8 text-center space-y-2 shadow-card">
              <BookOpen className="h-8 w-8 text-muted mx-auto" aria-hidden="true" />
              <p className="text-base font-semibold text-ink">
                {tab === "PENDING" ? "All caught up!" : "No completed homework yet"}
              </p>
              <p className="text-sm text-muted">
                {tab === "PENDING"
                  ? "You have no pending homework assignments right now."
                  : "Submitted assignments will appear here."}
              </p>
            </div>
          )}

          {!isLoading && !error && list.length > 0 && (
            <div className="space-y-3">
              {list.map((a) => {
                const sub = a.submission;
                const dueLabel = getDueLabel(a.dueDate, a.isOverdue);

                return (
                  <div
                    key={a.id}
                    className="rounded-card border border-border bg-surface p-4 shadow-card space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-primary truncate">
                        {a.subject} · Class {a.classLevel}
                        {a.stream ? ` (${a.stream})` : ""}
                      </span>
                      {!sub ? (
                        <span className="shrink-0 rounded-full bg-danger px-2.5 py-0.5 text-xs font-semibold text-surface">
                          {dueLabel}
                        </span>
                      ) : sub.status === "GRADED" ? (
                        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-semibold text-primary tabular-nums">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {sub.marksAwarded}/{a.maxMarks}
                        </span>
                      ) : (
                        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-text">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          Submitted
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-ink">{a.title}</h2>
                    {a.description && (
                      <p className="text-sm text-muted line-clamp-2">{a.description}</p>
                    )}

                    <div className="pt-2 border-t border-border flex items-center justify-between gap-2 text-xs">
                      <span className="text-muted tabular-nums">
                        Assigned: {formatDisplayDate(a.assignedDate)} · Marks: {a.maxMarks} pts
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(a);
                          setContent(sub?.content ?? "");
                          setAttachmentUrl(sub?.attachmentUrl ?? "");
                          setSubmitErr(null);
                        }}
                        className="min-h-[36px] font-semibold text-primary hover:underline cursor-pointer px-1"
                      >
                        {sub ? "View Submission" : "Submit"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>

        <StudentBottomNav />

        {/* Submit / View Homework Modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40">
            <div className="w-full max-w-[430px] rounded-t-card sm:rounded-card bg-surface border border-border p-5 shadow-card space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-primary">
                    {selected.subject} · {selected.maxMarks} Marks
                  </p>
                  <h2 className="text-lg font-bold text-ink mt-0.5">{selected.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close"
                  className="h-10 w-10 inline-flex items-center justify-center rounded-control text-muted hover:bg-page cursor-pointer shrink-0"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {selected.description && (
                <div className="rounded-control bg-page border border-border p-3 text-sm text-ink">
                  {selected.description}
                </div>
              )}

              {selected.submission ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span>Submitted on {formatDisplayDate(selected.submission.submittedAt)}</span>
                    <span className="font-semibold text-primary">
                      {selected.submission.status === "GRADED"
                        ? `Score: ${selected.submission.marksAwarded}/${selected.maxMarks}`
                        : "Awaiting grade"}
                    </span>
                  </div>
                  <div className="rounded-control border border-border bg-page p-3 text-sm text-ink whitespace-pre-wrap">
                    {selected.submission.content}
                  </div>
                  {selected.submission.feedback && (
                    <div className="rounded-control bg-primary-soft p-3 text-sm text-ink">
                      <p className="text-xs font-semibold text-primary mb-0.5">Teacher Feedback</p>
                      <p>{selected.submission.feedback}</p>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  {submitErr && (
                    <p role="alert" className="rounded-control bg-danger-soft px-3 py-2 text-xs text-danger font-medium">
                      {submitErr}
                    </p>
                  )}
                  <div>
                    <label htmlFor="hw-response" className="block text-xs font-semibold text-ink mb-1">
                      Your Answer / Work Summary
                    </label>
                    <textarea
                      id="hw-response"
                      required
                      rows={4}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Write your solutions, key steps, or notes..."
                      className="w-full rounded-control border border-border bg-page p-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="hw-link" className="block text-xs font-semibold text-ink mb-1">
                      Attachment Link (Optional)
                    </label>
                    <input
                      id="hw-link"
                      type="url"
                      value={attachmentUrl}
                      onChange={(e) => setAttachmentUrl(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="w-full min-h-[44px] rounded-control border border-border bg-page px-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-control bg-primary hover:bg-primary-hover text-surface text-sm font-semibold cursor-pointer disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {submitting ? "Submitting..." : "Submit Homework"}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
