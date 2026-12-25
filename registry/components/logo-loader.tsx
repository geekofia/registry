import { useEffect, useState, type ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export type LogoLoaderSize = "sm" | "md" | "lg";

export type LogoLoaderClassNames = {
  ring?: string;
  logo?: string;
  label?: string;
};

const SIZES: Record<LogoLoaderSize, { box: string; logo: string; label: string }> = {
  sm: { box: "size-10", logo: "size-5", label: "text-xs" },
  md: { box: "size-16", logo: "size-8", label: "text-sm" },
  lg: { box: "size-24", logo: "size-12", label: "text-base" },
};

/**
 * A loader with your logo: the logo breathing gently inside a thin ring that
 * spins around it, and "Loading…" under it. For a page or an app that's
 * loading, in place of a bare spinner.
 *
 * It waits `delay` milliseconds (300 by default) before drawing anything, so
 * a quick load never flashes it. With reduced motion asked for, nothing moves:
 * the ring stops spinning and fades in and out instead, and the logo still
 * breathes (its opacity only), so it never looks frozen.
 */
export function LogoLoader({
  logo,
  label = "Loading…",
  hideLabel = false,
  delay = 300,
  size = "md",
  fullScreen = false,
  className,
  classNames = {},
}: {
  /** Drawn inside the ring: an `<img>`, an inline SVG… It fills the logo's box. */
  logo: ReactNode;
  /** Shown under it, and names it for screen readers. */
  label?: string;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  /** Milliseconds before it appears; 0 shows it at once. */
  delay?: number;
  size?: LogoLoaderSize;
  /** Fills the viewport; otherwise it fills and centres in its parent. */
  fullScreen?: boolean;
  className?: string;
  classNames?: LogoLoaderClassNames;
}) {
  const [shown, setShown] = useState(delay <= 0);
  useEffect(() => {
    if (delay <= 0) return;
    const timer = setTimeout(() => setShown(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const sizes = SIZES[size];
  return (
    <div
      role="status"
      aria-label={label}
      data-shown={shown}
      className={twMerge(
        "flex flex-col items-center justify-center gap-3",
        fullScreen ? "bg-background fixed inset-0 z-50" : "h-full min-h-40 w-full",
        className,
      )}
    >
      {shown && (
        <>
          <div aria-hidden="true" className={twMerge("relative", sizes.box)}>
            <svg
              viewBox="0 0 48 48"
              fill="none"
              className={twMerge(
                "text-primary absolute inset-0 size-full motion-safe:animate-spin motion-safe:[animation-duration:1.1s] motion-reduce:animate-pulse motion-reduce:[animation-duration:2s]",
                classNames.ring,
              )}
            >
              <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="2" opacity="0.15" />
              <circle
                cx="24"
                cy="24"
                r="22"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="34 104"
              />
            </svg>
            <div
              className={twMerge(
                "absolute inset-0 m-auto flex animate-pulse items-center justify-center [animation-duration:2s] [&>img]:size-full [&>img]:object-contain [&>svg]:size-full",
                sizes.logo,
                classNames.logo,
              )}
            >
              {logo}
            </div>
          </div>
          <span
            className={twMerge(
              "text-muted-foreground",
              sizes.label,
              hideLabel && "sr-only",
              classNames.label,
            )}
          >
            {label}
          </span>
        </>
      )}
    </div>
  );
}
