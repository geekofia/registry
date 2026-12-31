import type { ReactNode } from "react";
import { SparklesIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { chatButtonClass } from "@/components/chat-panel";

const CHIP = twMerge(
  chatButtonClass({ variant: "outline" }),
  "h-auto rounded-xl px-3 py-2 text-left whitespace-normal",
);

/** A new chat: an icon tile, a greeting over a title, a description, and suggestion chips. */
export function ChatWelcome({
  icon = <SparklesIcon className="text-primary size-6" aria-hidden />,
  greeting,
  title,
  description,
  suggestions,
  onPick,
}: {
  icon?: ReactNode;
  /** The muted line, e.g. "Hi Asha". */
  greeting?: ReactNode;
  /** The large line. */
  title: ReactNode;
  description?: ReactNode;
  suggestions?: { key: string; label: string; icon?: ReactNode }[];
  onPick?: (label: string) => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-2 py-8 text-center">
      <div className="bg-card ring-border/60 flex size-14 items-center justify-center rounded-2xl border shadow-sm ring-4">
        {icon}
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="font-heading flex flex-col gap-1 tracking-tight">
          {greeting != null && (
            <span className="text-muted-foreground text-xl font-medium">{greeting}</span>
          )}
          <span className="text-2xl font-semibold">{title}</span>
        </h2>
        {description != null && (
          <p className="text-muted-foreground mx-auto max-w-80 text-sm leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {suggestions && suggestions.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map(({ key, label, icon: chipIcon }) => (
            <button key={key} type="button" className={CHIP} onClick={() => onPick?.(label)}>
              {chipIcon}
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
