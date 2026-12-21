"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, LogOut } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StudentBottomNav } from "@/components/StudentBottomNav";

export function SettingsStudentClient() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setSaving(true);
    try {
      await apiFetch("/api/me", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setMsg("Password updated successfully.");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not update password");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-page flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-page flex flex-col relative pb-24">
        <header className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 bg-surface border-b border-border pt-[max(0.75rem,env(safe-area-inset-top))]">
          <Link
            href="/profile"
            aria-label="Back to Profile"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-ink hover:bg-page shrink-0"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <div className="min-w-0 flex-1 text-center pr-11">
            <h1 className="text-lg font-semibold text-ink truncate">Settings</h1>
          </div>
        </header>

        <main className="flex-1 p-4 space-y-4">
          <form
            onSubmit={handleChangePassword}
            className="rounded-card border border-border bg-surface p-4 shadow-card space-y-3"
          >
            <h2 className="text-base font-bold text-ink">Change Password</h2>
            {msg && (
              <p className="rounded-control bg-primary-soft px-3 py-2 text-xs text-primary font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {msg}
              </p>
            )}
            {err && (
              <p role="alert" className="rounded-control bg-danger-soft px-3 py-2 text-xs text-danger font-semibold">
                {err}
              </p>
            )}
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-control border border-border bg-page px-3 text-base text-ink"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">New Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full min-h-[44px] rounded-control border border-border bg-page px-3 text-base text-ink"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[44px] rounded-control bg-primary hover:bg-primary-hover text-surface text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {saving ? "Updating..." : "Update Password"}
            </button>
          </form>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full min-h-[44px] rounded-control border border-danger bg-danger-soft text-danger text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {loggingOut ? "Logging out..." : "Log Out"}
          </button>
        </main>

        <StudentBottomNav />
      </div>
    </div>
  );
}
