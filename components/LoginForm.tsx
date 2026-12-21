"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, GraduationCap, AlertCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface LoginResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "STUDENT";
  };
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim() || !email.includes("@")) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    setFieldErrors(nextErrors);
    setFormError(null);

    if (Object.keys(nextErrors).length > 0) {
      setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch<LoginResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });

      if (data.user.role !== "STUDENT") {
        await apiFetch("/api/auth/logout", { method: "POST" });
        setFormError("This app is for students only. Use the Admin dashboard on port 3000.");
        setTimeout(() => errorSummaryRef.current?.focus(), 0);
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not sign in right now.");
      setTimeout(() => errorSummaryRef.current?.focus(), 0);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoStudent() {
    setEmail("aarav.sharma@apexcoaching.demo");
    setPassword("Student@123");
    setFieldErrors({});
    setFormError(null);
  }

  const hasError = Boolean(formError || fieldErrors.email || fieldErrors.password);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {hasError && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-control border border-danger bg-danger-soft p-3 text-sm text-ink"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-danger shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-semibold text-danger">Unable to sign in</p>
              {formError && <p>{formError}</p>}
              {fieldErrors.email && (
                <p>
                  <a href="#student-email" className="underline">
                    {fieldErrors.email}
                  </a>
                </p>
              )}
              {fieldErrors.password && (
                <p>
                  <a href="#student-password" className="underline">
                    {fieldErrors.password}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="student-email" className="block text-sm font-medium text-ink mb-1.5">
          Email address
        </label>
        <input
          id="student-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "student-email-error" : undefined}
          className="w-full min-h-[44px] rounded-control border border-border bg-surface px-3.5 text-base text-ink placeholder:text-muted focus:border-primary"
          placeholder="aarav.sharma@apexcoaching.demo"
        />
        {fieldErrors.email && (
          <p id="student-email-error" className="mt-1 text-sm text-danger">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="student-password" className="block text-sm font-medium text-ink mb-1.5">
          Password
        </label>
        <div className="relative">
          <input
            id="student-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? "student-password-error" : undefined}
            className="w-full min-h-[44px] rounded-control border border-border bg-surface pl-3.5 pr-12 text-base text-ink placeholder:text-muted focus:border-primary"
            placeholder="Enter password"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-0 top-0 flex h-[44px] w-[44px] items-center justify-center text-muted hover:text-ink rounded-control"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {fieldErrors.password && (
          <p id="student-password-error" className="mt-1 text-sm text-danger">
            {fieldErrors.password}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-control bg-primary px-4 text-sm font-semibold text-surface transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Signing in...
          </>
        ) : (
          "Sign in"
        )}
      </button>

      <div className="rounded-control border border-border bg-accent-soft p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-0.5 text-xs text-ink">
            <p className="font-semibold inline-flex items-center gap-1.5 text-accent-text">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              Demo Student (Aarav)
            </p>
            <p className="text-muted break-all">aarav.sharma@apexcoaching.demo / Student@123</p>
          </div>
          <button
            type="button"
            onClick={fillDemoStudent}
            className="min-h-[44px] shrink-0 rounded-control bg-accent px-3.5 text-xs font-semibold text-ink cursor-pointer"
          >
            Fill
          </button>
        </div>
      </div>
    </form>
  );
}
