import type { ReactNode } from "react";
import { InfoIcon, TriangleAlertIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

export type NoteTone = "info" | "warning";

const TONES: Record<NoteTone, { box: string; icon: string }> = {
  info: { box: "border-border bg-muted/50", icon: "text-muted-foreground" },
  warning: {
    box: "border-amber-500/30 bg-amber-500/10 text-amber-950 dark:text-amber-100",
    icon: "text-amber-600 dark:text-amber-400",
  },
};

/**
 * A note about a whole form, step or page: a tinted box with an icon, for
 * what applies to everything above it ("A change applies from today")
 * rather than to one field. `warning` is for what can't be undone or is
 * easy to miss; errors belong in an alert, not here.
 *
 * Several related notes read better as one: pass a list as children.
 */
export function Note({
  tone = "info",
  title,
  children,
  className,
  classNames = {},
}: {
  tone?: NoteTone;
  title?: ReactNode;
  children: ReactNode;
  className?: string;
  classNames?: { icon?: string; title?: string; body?: string };
}) {
  const Icon = tone === "warning" ? TriangleAlertIcon : InfoIcon;
  return (
    <div
      role="note"
      data-tone={tone}
      className={twMerge("flex gap-3 rounded-lg border p-3 text-sm", TONES[tone].box, className)}
    >
      <Icon
        aria-hidden
        className={twMerge("mt-0.5 size-4 shrink-0", TONES[tone].icon, classNames.icon)}
      />
      <div className="flex min-w-0 flex-col gap-1">
        {title && <p className={twMerge("font-medium", classNames.title)}>{title}</p>}
        <div
          className={twMerge(
            "flex flex-col gap-1 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1 [&_ul]:pl-4",
            tone === "info" && "text-muted-foreground",
            classNames.body,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
