import type { ReactNode } from "react";
import { CircleAlertIcon, LoaderIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { chatButtonClass } from "@/components/chat-panel";

export type ChatActionStatus = "pending" | "confirmed" | "dismissed" | "expired" | "stale";

type Settled = "dismissed" | "expired" | "stale";

export type ChatActionLabels = {
  confirm: string;
  dismiss: string;
  /** The badge when confirmed but what it sent didn't go through. */
  failed: string;
  status: Record<Settled, string>;
  notes: Record<Settled, string>;
};

const ENGLISH: ChatActionLabels = {
  confirm: "Confirm",
  dismiss: "Dismiss",
  failed: "Not done",
  status: { dismissed: "Dismissed", expired: "Expired", stale: "Out of date" },
  notes: {
    dismissed: "Dismissed. Nothing was sent.",
    expired: "This card has expired. Ask again if you still want it.",
    stale: "This changed since I suggested it. Ask me to check again.",
  },
};

const CARD =
  "group/card bg-card text-card-foreground ring-foreground/10 flex flex-col gap-(--card-spacing) overflow-hidden rounded-2xl py-(--card-spacing) text-sm ring-1 [--card-spacing:--spacing(6)] has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)] *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl";
const CARD_HEADER =
  "group/card-header @container/card-header grid auto-rows-min items-start gap-2 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)";
const CARD_TITLE = "font-heading text-base font-medium";
const CARD_CONTENT = "px-(--card-spacing)";
const CARD_FOOTER =
  "flex items-center rounded-b-xl px-(--card-spacing) [.border-t]:pt-(--card-spacing)";

const BADGE =
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!";
const BADGE_VARIANTS = {
  default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
  secondary: "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
  destructive:
    "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
};

/** One label/value line of a card (a dt and dd in a 6.5rem/1fr grid). */
export function ChatActionRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

/**
 * A card the assistant suggests: a title with a status badge, its rows,
 * Confirm and Dismiss while pending, an inline error, and what a stale,
 * expired, dismissed or confirmed card says.
 */
export function ChatActionCard({
  title,
  status,
  children,
  confirmedLabel,
  confirmLabel,
  failed = false,
  outcome,
  error,
  busy,
  confirmDisabled = false,
  onConfirm,
  onDismiss,
  labels,
}: {
  title: string;
  status: ChatActionStatus;
  /** The rows (ChatActionRow), or anything the card lists. */
  children: ReactNode;
  /** The badge once confirmed, e.g. "Applied". */
  confirmedLabel: string;
  /** The main button while pending; the confirm label unless given ("Review in form"). */
  confirmLabel?: string;
  /** Confirmed, but what it sent didn't go through. */
  failed?: boolean;
  /** Under the rows once confirmed, e.g. a link to the screen. */
  outcome?: ReactNode;
  error?: string | null;
  busy: boolean;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onDismiss: () => void;
  /** Partial; `status` and `notes` merge with the English ones too. */
  labels?: Partial<Omit<ChatActionLabels, "status" | "notes">> & {
    status?: Partial<ChatActionLabels["status"]>;
    notes?: Partial<ChatActionLabels["notes"]>;
  };
}) {
  const l: ChatActionLabels = {
    ...ENGLISH,
    ...labels,
    status: { ...ENGLISH.status, ...labels?.status },
    notes: { ...ENGLISH.notes, ...labels?.notes },
  };
  const badge =
    status === "confirmed"
      ? failed
        ? { label: l.failed, variant: "destructive" as const }
        : { label: confirmedLabel, variant: "default" as const }
      : status === "pending"
        ? null
        : { label: l.status[status], variant: "secondary" as const };
  const note =
    status === "stale" || status === "expired" || status === "dismissed" ? l.notes[status] : null;

  return (
    <div
      data-slot="card"
      data-size="sm"
      className={twMerge(CARD, "gap-3 py-3 [--card-spacing:--spacing(3)]")}
    >
      <div
        data-slot="card-header"
        className={twMerge(CARD_HEADER, "flex items-center justify-between gap-2")}
      >
        <div data-slot="card-title" className={twMerge(CARD_TITLE, "text-sm")}>
          {title}
        </div>
        {badge && (
          <span
            data-slot="badge"
            data-variant={badge.variant}
            className={twMerge(BADGE, BADGE_VARIANTS[badge.variant])}
          >
            {badge.label}
          </span>
        )}
      </div>
      <div data-slot="card-content" className={twMerge(CARD_CONTENT, "flex flex-col gap-2")}>
        <dl className="flex flex-col gap-1.5">{children}</dl>
        {note && <p className="text-muted-foreground">{note}</p>}
        {status === "confirmed" && outcome}
        {error && (
          <p role="alert" className="text-destructive flex items-start gap-1.5">
            <CircleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{error}</span>
          </p>
        )}
      </div>
      {status === "pending" && (
        <div data-slot="card-footer" className={twMerge(CARD_FOOTER, "gap-2")}>
          <button
            type="button"
            className={chatButtonClass({ size: "sm" })}
            disabled={busy || confirmDisabled}
            onClick={onConfirm}
          >
            {busy && <LoaderIcon className="animate-spin" data-icon="inline-start" aria-hidden />}
            {confirmLabel ?? l.confirm}
          </button>
          <button
            type="button"
            className={chatButtonClass({ variant: "ghost", size: "sm" })}
            disabled={busy}
            onClick={onDismiss}
          >
            {l.dismiss}
          </button>
        </div>
      )}
    </div>
  );
}
