import type { ReactNode } from "react";
import { Maximize2Icon, Minimize2Icon, SquarePenIcon, XIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

const BUTTON_BASE =
  "group/button inline-flex shrink-0 items-center justify-center rounded-4xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

const BUTTON_VARIANTS = {
  default: "bg-primary text-primary-foreground hover:bg-primary/80",
  outline:
    "border-border bg-input/30 hover:bg-input/50 hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
  ghost:
    "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
};

const BUTTON_SIZES = {
  default:
    "h-9 gap-1.5 px-3 pointer-coarse:h-11 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
  sm: "h-8 gap-1 px-3 pointer-coarse:h-10 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
  "icon-sm": "size-8 pointer-coarse:size-10",
};

/** The button classes the chat parts share (the app's shadcn Button look). */
export const chatButtonClass = ({
  variant = "default",
  size = "default",
}: {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "icon-sm";
}) => twMerge(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size]);

export type ChatPanelLabels = { newChat: string; expand: string; shrink: string; close: string };

const ENGLISH: ChatPanelLabels = {
  newChat: "New chat",
  expand: "Expand",
  shrink: "Shrink",
  close: "Close",
};

/**
 * "inset": the desktop card, fixed at the right edge with a 0.5rem gap,
 * 420px wide or up to 64rem expanded.
 * "plain": a full-height column, for the app's own sheet or dialog.
 */
export function ChatPanel({
  variant = "inset",
  expanded = false,
  label,
  header,
  watermark,
  children,
  className,
}: {
  variant?: "inset" | "plain";
  expanded?: boolean;
  /** Names the region (aria-label on the inset <aside>). */
  label: string;
  header: ReactNode;
  /** Behind everything, e.g. a faint mark (absolute, -z-10, pointer-events-none). */
  watermark?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  if (variant === "plain") {
    return (
      <div className={twMerge("relative isolate flex h-full min-h-0 flex-col", className)}>
        {watermark}
        {header}
        {children}
      </div>
    );
  }
  return (
    <aside
      aria-label={label}
      className={twMerge(
        // An inset card like the page beside it: the same 0.5rem gap, corners and shadow.
        "bg-background animate-in slide-in-from-right-4 fixed inset-y-2 right-2 isolate z-30 flex flex-col overflow-hidden rounded-xl border shadow-sm",
        expanded ? "w-[min(64rem,calc(100vw-1rem))]" : "w-105",
        className,
      )}
    >
      {watermark}
      {header}
      {children}
    </aside>
  );
}

/** The header row: a slot before the title (a history menu), the title, then New chat, Expand (when onExpandedChange is given) and Close. */
export function ChatPanelHeader({
  start,
  title,
  onNewChat,
  expanded = false,
  onExpandedChange,
  onClose,
  labels,
}: {
  start?: ReactNode;
  title: ReactNode;
  onNewChat?: () => void;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  onClose?: () => void;
  labels?: Partial<ChatPanelLabels>;
}) {
  const text = { ...ENGLISH, ...labels };
  const iconButton = chatButtonClass({ variant: "ghost", size: "icon-sm" });
  return (
    <div className="flex items-center gap-1 border-b px-2 py-2">
      {start}
      <div className="min-w-0 flex-1 truncate px-1 text-sm font-medium">{title}</div>
      <button type="button" aria-label={text.newChat} onClick={onNewChat} className={iconButton}>
        <SquarePenIcon />
      </button>
      {onExpandedChange && (
        <button
          type="button"
          aria-label={expanded ? text.shrink : text.expand}
          onClick={() => onExpandedChange(!expanded)}
          className={iconButton}
        >
          {expanded ? <Minimize2Icon /> : <Maximize2Icon />}
        </button>
      )}
      <button type="button" aria-label={text.close} onClick={onClose} className={iconButton}>
        <XIcon />
      </button>
    </div>
  );
}

/** A small muted, centred line under the composer. */
export function ChatPanelFooter({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground px-4 pb-[calc(0.5rem+env(safe-area-inset-bottom))] text-center text-xs">
      {children}
    </p>
  );
}
