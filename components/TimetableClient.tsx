"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { ArrowLeft, Clock, Users, AlertCircle, MapPin } from "lucide-react";
import { swrFetcher, type ApiError } from "@/lib/api";
import { DAY_NAMES, formatTime12 } from "@/lib/format";
import { StudentBottomNav } from "@/components/StudentBottomNav";

interface MeResponse {
  user: {
    role: string;
    student: { classLevel: string } | null;
  };
}

interface ScheduleResponse {
  classLevels: string[];
  slots: Array<{
    id: string;
    batchName: string;
    classLevel: string;
    batchActive: boolean;
    studentCount: number;
    teacherName: string;
    subject: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    room: string;
  }>;
}

export function TimetableClient() {
  const router = useRouter();
  const [selectedClass, setSelectedClass] = useState<string>("");

  const { data: meData, error: meError } = useSWR<MeResponse, ApiError>("/api/me", swrFetcher, {
    shouldRetryOnError: false,
  });

  useEffect(() => {
    if (meError?.status === 401) {
      router.replace("/login");
    }
  }, [meError, router]);

  useEffect(() => {
    if (!selectedClass && meData?.user?.student?.classLevel) {
      setSelectedClass(meData.user.student.classLevel);
    }
  }, [meData, selectedClass]);

  const { data, error, isLoading, mutate } = useSWR<ScheduleResponse, ApiError>(
    selectedClass ? `/api/schedule?classLevel=${encodeURIComponent(selectedClass)}` : "/api/schedule",
    swrFetcher,
    { refreshInterval: 8000, revalidateOnFocus: true }
  );

  const classLevels = data?.classLevels ?? ["10", "12"];
  const slots = data?.slots ?? [];

  // Group slots by day of week (Mon..Sun order)
  const dayOrder = [1, 2, 3, 4, 5, 6, 0];
  const grouped = dayOrder
    .map((day) => ({
      day,
      name: DAY_NAMES[day],
      items: slots.filter((s) => s.dayOfWeek === day),
    }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-page flex flex-col pb-24">
        <header className="sticky top-0 z-20 flex items-center gap-2 px-3 py-2.5 bg-surface border-b border-border pt-[max(0.625rem,env(safe-area-inset-top))]">
          <Link
            href="/"
            aria-label="Back to home"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-ink hover:bg-page"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <h1 className="text-lg font-semibold text-ink">Batch &amp; Timetable</h1>
        </header>

        <main className="flex-1 p-4 space-y-4">
          {/* Class Tabs */}
          <div
            role="tablist"
            aria-label="Select class timetable"
            className="grid gap-1 rounded-control border border-border bg-border/60 p-1"
            style={{ gridTemplateColumns: `repeat(${Math.max(classLevels.length, 1)}, minmax(0, 1fr))` }}
          >
            {classLevels.map((lvl) => {
              const active = selectedClass === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedClass(lvl)}
                  className={`min-h-[40px] rounded-control text-sm font-semibold transition-colors cursor-pointer ${
                    active ? "bg-primary text-surface shadow-card" : "bg-transparent text-ink"
                  }`}
                >
                  Class {lvl}
                </button>
              );
            })}
          </div>

          {isLoading ? (
            <p className="p-6 text-sm text-muted text-center">Loading timetable...</p>
          ) : error ? (
            <div role="alert" className="rounded-card border border-danger bg-danger-soft p-4 text-sm text-ink space-y-2">
              <p className="font-semibold text-danger inline-flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                Could not load timetable
              </p>
              <p>{error.message}</p>
              <button
                type="button"
                onClick={() => mutate()}
                className="min-h-[44px] rounded-control border border-border bg-surface px-4 text-sm font-semibold text-ink cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : grouped.length === 0 ? (
            <div className="rounded-card border border-border bg-surface p-6 text-center text-sm text-muted shadow-card">
              No timetable entries for Class {selectedClass} yet.
            </div>
          ) : (
            <div className="space-y-5">
              {grouped.map((group) => (
                <section key={group.day} className="space-y-2.5">
                  <h2 className="text-sm font-semibold text-ink">{group.name}</h2>
                  <ul className="space-y-2.5">
                    {group.items.map((slot) => (
                      <li
                        key={slot.id}
                        className="rounded-card border border-border bg-surface p-3.5 shadow-card space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink">
                              {slot.subject} · Class {slot.classLevel}
                            </p>
                            <p className="text-xs text-muted truncate">
                              {slot.batchName} · {slot.teacherName}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-control bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
                            Active
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Users className="h-3.5 w-3.5" aria-hidden="true" />
                            {slot.studentCount} Students
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {slot.room}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </main>

        <StudentBottomNav />
      </div>
    </div>
  );
}
