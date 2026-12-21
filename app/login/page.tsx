import { ApexLogo } from "@/components/ApexLogo";
import { LoginForm } from "@/components/LoginForm";

export default function StudentLoginPage() {
  return (
    <main className="min-h-screen bg-page flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[430px] rounded-card border border-border bg-surface p-6 shadow-card">
        <div className="mb-6 space-y-3">
          <ApexLogo />
          <div>
            <h1 className="text-2xl font-semibold text-ink tracking-tight">
              Student sign in
            </h1>
            <p className="mt-1 text-sm text-muted">
              Track attendance, marks, homework, quizzes, and your exam calendar.
            </p>
          </div>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
