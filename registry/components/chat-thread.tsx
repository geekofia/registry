import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronRightIcon, CircleAlertIcon, LoaderIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { chatButtonClass } from "@/components/chat-panel";
import { MarkdownLite } from "@/components/markdown-lite";
import type { ChatStep } from "@/lib/chat-turn";

// The trace pieces below are private: trace.tsx's classes, with the
// collapsible built on Base UI.

function Trace({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="trace"
      className={twMerge(
        "*:has-[>[data-slot=trace-line]]:focus-visible:ring-ring/50 flex w-full min-w-0 flex-col gap-3 *:has-[>[data-slot=trace-line]]:flex *:has-[>[data-slot=trace-line]]:w-fit *:has-[>[data-slot=trace-line]]:max-w-full *:has-[>[data-slot=trace-line]]:min-w-0 *:has-[>[data-slot=trace-line]]:rounded-lg *:has-[>[data-slot=trace-line]]:text-left *:has-[>[data-slot=trace-line]]:outline-none *:has-[>[data-slot=trace-line]]:focus-visible:ring-[3px]",
        className,
      )}
      {...props}
    />
  );
}

function TraceLine({
  className,
  status,
  ...props
}: ComponentProps<"span"> & { status?: "running" | "error" | "pending" }) {
  return (
    <span
      data-slot="trace-line"
      data-status={status}
      className={twMerge(
        "text-muted-foreground in-[a:hover,button:hover]:text-foreground data-[status=error]:text-destructive data-[status=error]:in-[a:hover,button:hover]:text-destructive data-[status=running]:*:data-[slot=trace-title]:shimmer flex w-fit max-w-full min-w-0 items-center gap-2 text-sm transition-colors in-[a,button]:cursor-pointer data-[status=pending]:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

function TraceIcon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-icon"
      aria-hidden="true"
      className={twMerge(
        "flex size-4 shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [[data-slot=trace-title]~&]:-ml-1",
        className,
      )}
      {...props}
    />
  );
}

function TraceTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-title"
      className={twMerge("motion-reduce:shimmer-none min-w-0 truncate", className)}
      {...props}
    />
  );
}

function TraceDescription({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-description"
      className={twMerge("text-muted-foreground/70 shrink-0 tabular-nums", className)}
      {...props}
    />
  );
}

function TraceCollapsible({ className, ...props }: Collapsible.Root.Props) {
  return (
    <Collapsible.Root
      data-slot="trace-collapsible"
      className={twMerge("flex w-full min-w-0 flex-col", className as string | undefined)}
      {...props}
    />
  );
}

function TraceCollapsibleTrigger({ children, ...props }: Collapsible.Trigger.Props) {
  return (
    <Collapsible.Trigger
      data-slot="trace-collapsible-trigger"
      className="group/trace-collapsible-trigger text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 has-[[data-status=error]]:text-destructive flex w-fit max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-lg text-left transition-colors outline-none focus-visible:ring-[3px]"
      {...props}
    >
      {children}
      <TraceIcon className="transition-transform group-aria-expanded/trace-collapsible-trigger:rotate-90">
        <ChevronRightIcon />
      </TraceIcon>
    </Collapsible.Trigger>
  );
}

function TraceCollapsibleContent({ children, ...props }: Collapsible.Panel.Props) {
  return (
    <Collapsible.Panel
      data-slot="trace-collapsible-content"
      className="h-(--collapsible-panel-height) min-w-0 overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0"
      {...props}
    >
      <div
        data-slot="trace-collapsible-content-inner"
        className="text-muted-foreground mt-2.5 mb-1 ml-[calc(--spacing(2)-1px)] min-w-0 border-l pr-1 pl-4 leading-relaxed wrap-break-word"
      >
        {children}
      </div>
    </Collapsible.Panel>
  );
}

const StepIcon = ({
  icon,
  renderIcon,
}: {
  icon: string | null;
  renderIcon: (icon: string | null) => ReactNode;
}) => <TraceIcon>{renderIcon(icon)}</TraceIcon>;

/** The outer column that holds the thread and the composer area. */
export function ChatBody({ children }: { children: ReactNode }) {
  return <div className="flex min-h-0 flex-1 flex-col">{children}</div>;
}

/** The padded wrapper under the thread, for the composer. */
export function ChatComposerArea({ children }: { children: ReactNode }) {
  return <div className="px-4 pb-2">{children}</div>;
}

/** The scrolling list, polite live region; scrolls to the end whenever `scrollKey` changes. */
export function ChatThread({ children, scrollKey }: { children: ReactNode; scrollKey?: unknown }) {
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bottom.current?.scrollIntoView?.({ block: "end" });
  }, [scrollKey]);
  return (
    <div
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4"
      aria-live="polite"
    >
      {children}
      <div ref={bottom} />
    </div>
  );
}

/** The person's question: a muted bubble on the right, line breaks kept. */
export function ChatQuestion({ children }: { children: string }) {
  return (
    <p className="bg-muted ml-auto max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap">
      {children}
    </p>
  );
}

/** The answer, as markdown-lite. */
export function ChatAnswer({ text }: { text: string }) {
  return <MarkdownLite text={text} className="text-sm" />;
}

const lookedAt = (count: number) =>
  count === 1 ? "Looked at 1 thing" : `Looked at ${count} things`;

/** A finished turn's steps, folded: "Looked at N things", red if any failed. Nothing when empty. */
export function ChatSteps({
  steps,
  renderIcon,
  labels,
}: {
  steps: { label: string; ok: boolean; icon: string | null; detail: string | null }[];
  renderIcon: (icon: string | null) => ReactNode;
  labels?: { lookedAt?: (count: number) => string };
}) {
  if (steps.length === 0) return null;
  const title = (labels?.lookedAt ?? lookedAt)(steps.length);
  return (
    <TraceCollapsible>
      <TraceCollapsibleTrigger>
        <TraceLine status={steps.some((step) => !step.ok) ? "error" : undefined}>
          <TraceTitle>{title}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <Trace>
          {steps.map((step, index) => (
            <TraceLine key={index} status={step.ok ? undefined : "error"}>
              <StepIcon icon={step.icon} renderIcon={renderIcon} />
              <TraceTitle>{step.label}</TraceTitle>
              {step.detail && <TraceDescription>{step.detail}</TraceDescription>}
            </TraceLine>
          ))}
        </Trace>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

/** The running turn's steps, open, each with its status. */
export function ChatLiveSteps({
  steps,
  renderIcon,
}: {
  steps: ChatStep[];
  renderIcon: (icon: string | null) => ReactNode;
}) {
  if (steps.length === 0) return null;
  return (
    <Trace>
      {steps.map((step) => (
        <TraceLine key={step.id} status={step.status === "done" ? undefined : step.status}>
          <StepIcon icon={step.icon} renderIcon={renderIcon} />
          <TraceTitle>{step.label}</TraceTitle>
          {step.detail && <TraceDescription>{step.detail}</TraceDescription>}
        </TraceLine>
      ))}
    </Trace>
  );
}

/** The spinner line until text arrives ("Working…"). */
export function ChatWorking({ label = "Working…" }: { label?: string }) {
  return (
    <TraceLine status="running">
      <TraceIcon>
        <LoaderIcon className="animate-spin" />
      </TraceIcon>
      <TraceTitle>{label}</TraceTitle>
    </TraceLine>
  );
}

/** A row with an icon, a message and an outline button: an error with Retry, or a notice with New chat. */
export function ChatProblem({
  message,
  action,
  tone = "error",
}: {
  message: string;
  action?: { label: string; onClick: () => void; disabled?: boolean };
  tone?: "error" | "notice";
}) {
  return (
    <div className="text-muted-foreground flex items-center gap-2 text-sm">
      {tone === "error" && (
        <CircleAlertIcon className="text-destructive size-4 shrink-0" aria-hidden />
      )}
      <span className="flex-1">{message}</span>
      {action && (
        <button
          type="button"
          disabled={action.disabled}
          onClick={action.onClick}
          className={chatButtonClass({ variant: "outline", size: "sm" })}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
