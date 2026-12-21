"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import JsBarcode from "jsbarcode";
import {
  ArrowLeft,
  Settings,
  Mail,
  Phone,
  Users,
  MapPin,
  PhoneCall,
  Calendar,
  CreditCard,
  AlertCircle,
  X,
  CheckCircle2,
} from "lucide-react";
import { apiFetch, swrFetcher, type ApiError } from "@/lib/api";
import { StudentBottomNav } from "@/components/StudentBottomNav";

interface MeResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    phone: string | null;
    student: {
      id: string;
      rollNo: string;
      classLevel: string;
      stream: string | null;
      guardianName: string | null;
      guardianPhone: string | null;
      emergencyPhone: string | null;
      address: string | null;
      dateOfBirth: string | null;
      batch: {
        name: string;
        room: string | null;
      };
    } | null;
  };
}

function StudentBarcode({ value }: { value: string }) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (svgRef.current && value) {
      JsBarcode(svgRef.current, value, {
        format: "CODE128",
        width: 1.8,
        height: 48,
        displayValue: true,
        fontSize: 12,
        margin: 4,
        lineColor: "#080f18",
        background: "#ffffff",
      });
    }
  }, [value]);

  return <svg ref={svgRef} className="mx-auto max-w-full" aria-label={`Barcode for ${value}`} />;
}

export function ProfileStudentClient() {
  const router = useRouter();
  const [showIdCard, setShowIdCard] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const [phone, setPhone] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [address, setAddress] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const { data, error, isLoading, mutate } = useSWR<MeResponse, ApiError>(
    "/api/me",
    swrFetcher,
    { shouldRetryOnError: false }
  );

  useEffect(() => {
    if (error?.status === 401) {
      router.replace("/login");
    }
  }, [error, router]);

  function openEdit() {
    if (!data?.user) return;
    setPhone(data.user.phone ?? "");
    setGuardianName(data.user.student?.guardianName ?? "");
    setGuardianPhone(data.user.student?.guardianPhone ?? "");
    setEmergencyPhone(data.user.student?.emergencyPhone ?? "");
    setAddress(data.user.student?.address ?? "");
    setDateOfBirth(data.user.student?.dateOfBirth ?? "");
    setSaveErr(null);
    setEditOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaveErr(null);
    setSaving(true);
    try {
      await apiFetch("/api/me", {
        method: "PATCH",
        body: JSON.stringify({
          phone: phone.trim() || null,
          guardianName: guardianName.trim() || null,
          guardianPhone: guardianPhone.trim() || null,
          emergencyPhone: emergencyPhone.trim() || null,
          address: address.trim() || null,
          dateOfBirth: dateOfBirth.trim() || null,
        }),
      });
      setEditOpen(false);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
      await mutate();
    } catch (err) {
      setSaveErr(err instanceof Error ? err.message : "Could not update profile");
    } finally {
      setSaving(false);
    }
  }

  const user = data?.user;
  const student = user?.student;
  const initials = (user?.name ?? "S")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-page flex flex-col relative pb-24">
        <header className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 bg-surface border-b border-border pt-[max(0.75rem,env(safe-area-inset-top))]">
          <Link
            href="/"
            aria-label="Back to Home"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-ink hover:bg-page shrink-0"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <h1 className="text-lg font-semibold text-ink truncate">My Profile</h1>
          <Link
            href="/settings"
            aria-label="Account Settings"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-ink hover:bg-page shrink-0"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </Link>
        </header>

        <main className="flex-1 p-4 space-y-4">
          {savedToast && (
            <div className="rounded-control bg-primary-soft px-3 py-2 text-xs font-semibold text-primary flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Contact details updated.
            </div>
          )}

          {isLoading && (
            <div className="space-y-4" aria-busy="true">
              <div className="h-44 rounded-card bg-surface border border-border animate-pulse" />
              <div className="h-64 rounded-card bg-surface border border-border animate-pulse" />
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

          {!isLoading && !error && user && student && (
            <>
              {/* Profile Header */}
              <div className="flex flex-col items-center text-center space-y-1.5 pt-2">
                <div className="h-24 w-24 rounded-full bg-primary-soft border-2 border-primary flex items-center justify-center text-2xl font-bold text-primary">
                  {initials}
                </div>
                <h2 className="text-xl font-bold text-ink pt-1">{user.name}</h2>
                <p className="text-sm text-muted">
                  Class {student.classLevel}
                  {student.stream ? ` - ${student.stream}` : ""}
                </p>
                <p className="text-xs text-muted tabular-nums">Roll No: {student.rollNo}</p>
                <span className="inline-flex rounded-full bg-accent px-3.5 py-1 text-xs font-semibold text-ink">
                  Batch: {student.batch.name}
                </span>
              </div>

              {/* Toggle Student ID Card */}
              <button
                type="button"
                onClick={() => setShowIdCard((v) => !v)}
                className="w-full min-h-[44px] rounded-control border border-border bg-surface hover:bg-primary-soft text-sm font-semibold text-primary flex items-center justify-center gap-2 cursor-pointer shadow-card"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                {showIdCard ? "Hide Student ID Card" : "Show Student ID Card"}
              </button>

              {showIdCard && (
                <section className="rounded-card border-2 border-primary bg-surface p-4 shadow-card space-y-3 text-center">
                  <div className="border-b border-border pb-2">
                    <p className="text-sm font-bold text-primary">APEX COACHING CENTRE</p>
                    <p className="text-[11px] text-muted">OFFICIAL STUDENT IDENTITY CARD</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-base font-bold text-ink">{user.name}</p>
                    <p className="text-xs text-muted">
                      Class {student.classLevel} · {student.batch.name}
                    </p>
                    <p className="text-xs font-semibold text-primary tabular-nums">
                      Roll No: {student.rollNo}
                    </p>
                  </div>
                  <div className="pt-1">
                    <StudentBarcode value={student.rollNo} />
                  </div>
                </section>
              )}

              {/* Personal Details */}
              <section className="rounded-card border border-border bg-surface p-4 shadow-card space-y-3">
                <h3 className="text-base font-bold text-primary">Personal Details</h3>
                <div className="divide-y divide-border text-sm">
                  <div className="py-2.5 flex items-start gap-3">
                    <Mail className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted">Email</p>
                      <p className="font-medium text-ink break-all">{user.email}</p>
                    </div>
                  </div>
                  <div className="py-2.5 flex items-start gap-3">
                    <Phone className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-muted">Phone</p>
                      <p className="font-medium text-ink tabular-nums">{user.phone || "Not set"}</p>
                    </div>
                  </div>
                  <div className="py-2.5 flex items-start gap-3">
                    <Users className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-muted">Parent / Guardian</p>
                      <p className="font-medium text-ink">
                        {student.guardianName || "Not set"}
                        {student.guardianPhone ? ` (${student.guardianPhone})` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="py-2.5 flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-muted">Address</p>
                      <p className="font-medium text-ink">{student.address || "Not set"}</p>
                    </div>
                  </div>
                  <div className="py-2.5 flex items-start gap-3">
                    <PhoneCall className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-muted">Emergency Contact</p>
                      <p className="font-medium text-ink tabular-nums">
                        {student.emergencyPhone || "Not set"}
                      </p>
                    </div>
                  </div>
                  <div className="pt-2.5 flex items-start gap-3">
                    <Calendar className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-muted">Date of Birth</p>
                      <p className="font-medium text-ink">{student.dateOfBirth || "Not set"}</p>
                    </div>
                  </div>
                </div>
              </section>

              <button
                type="button"
                onClick={openEdit}
                className="w-full min-h-[44px] rounded-control bg-primary hover:bg-primary-hover text-surface text-sm font-semibold cursor-pointer"
              >
                Edit Profile
              </button>
            </>
          )}
        </main>

        <StudentBottomNav />

        {/* Edit Contact Modal */}
        {editOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40">
            <div className="w-full max-w-[430px] rounded-t-card sm:rounded-card bg-surface border border-border p-5 shadow-card space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-ink">Edit Contact Details</h2>
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  aria-label="Close"
                  className="h-10 w-10 inline-flex items-center justify-center rounded-control text-muted hover:bg-page cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <form onSubmit={handleSave} className="space-y-3">
                {saveErr && (
                  <p role="alert" className="rounded-control bg-danger-soft px-3 py-2 text-xs text-danger font-medium">
                    {saveErr}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full min-h-[44px] rounded-control border border-border bg-page px-3 text-base text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Guardian Name</label>
                  <input
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="w-full min-h-[44px] rounded-control border border-border bg-page px-3 text-base text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Guardian Phone</label>
                  <input
                    type="text"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    className="w-full min-h-[44px] rounded-control border border-border bg-page px-3 text-base text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Emergency Contact</label>
                  <input
                    type="text"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    className="w-full min-h-[44px] rounded-control border border-border bg-page px-3 text-base text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full min-h-[44px] rounded-control border border-border bg-page px-3 text-base text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full min-h-[44px] rounded-control border border-border bg-page px-3 text-base text-ink"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full min-h-[44px] rounded-control bg-primary hover:bg-primary-hover text-surface text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
