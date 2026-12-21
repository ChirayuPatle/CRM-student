import React from "react";

interface ApexLogoProps {
  compact?: boolean;
}

export function ApexLogo({ compact = false }: ApexLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Apex Coaching Centre logo"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" className="fill-primary-soft" />
        <path
          d="M16 6L6.5 25H11.2L16 14.8L20.8 25H25.5L16 6Z"
          className="fill-primary"
        />
        <path d="M12.2 21.5L16 14L19.8 21.5H12.2Z" className="fill-accent" />
      </svg>
      {!compact && (
        <div className="leading-tight">
          <p className="text-sm font-semibold text-ink tracking-tight">
            Apex Coaching Centre
          </p>
          <p className="text-xs text-muted">Student App</p>
        </div>
      )}
    </div>
  );
}
