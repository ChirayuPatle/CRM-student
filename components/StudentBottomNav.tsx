"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarDays, Bell, User } from "lucide-react";

interface StudentBottomNavProps {
  unreadCount?: number;
}

const tabs = [
  { href: "/", label: "Home", icon: Home, ready: true },
  { href: "/calendar", label: "Calendar", icon: CalendarDays, ready: true },
  { href: "/notifications", label: "Notifications", icon: Bell, ready: true },
  { href: "/profile", label: "Profile", icon: User, ready: true },
];

export function StudentBottomNav({ unreadCount = 0 }: StudentBottomNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary student navigation"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-surface border-t border-border pb-[max(0.5rem,env(safe-area-inset-bottom))] z-30"
    >
      <div className="grid grid-cols-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          const showDot = tab.label === "Notifications" && unreadCount > 0;

          if (!tab.ready) {
            return (
              <div
                key={tab.label}
                aria-disabled="true"
                className="min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-xs font-medium text-muted opacity-60 select-none relative"
              >
                <span className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {showDot && (
                    <span
                      aria-label={`${unreadCount} unread notifications`}
                      className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-accent border border-surface"
                    />
                  )}
                </span>
                <span>{tab.label}</span>
              </div>
            );
          }

          return (
            <Link
              key={tab.label}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={`min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-xs font-medium relative transition-colors ${
                isActive ? "text-primary" : "text-muted hover:text-ink"
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-0.5 rounded-full bg-primary"
                />
              )}
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
