import type { ReactNode } from "react";
import { CheckIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import type { FormSteps as Steps } from "@/hooks/use-form-steps";

export type FormStepsLabels = {
  /** The step row's name. */
  nav: string;
  /** Announced on each move, for screen readers: "Step 2 of 3: Address". */
  stepOf: (n: number, total: number, title: string) => string;
};

const ENGLISH: FormStepsLabels = {
  nav: "Steps",
  stepOf: (n, total, title) => `Step ${n} of ${total}: ${title}`,
};

/**
 * The row of steps at the top of a stepped form (useFormSteps): for each, a
 * number (a tick once done, red when it holds an error) with its title
 * beneath, the numbers joined by a line. Steps that can be opened are
 * buttons; the current one has aria-current="step", and each move is
 * announced.
 */
export function FormSteps<Id extends string>({
  steps,
  errorIds = [],
  labels = ENGLISH,
  className,
}: {
  steps: Steps<Id>;
  /** Steps holding an error (steps.stepsWithErrors(...)); steps not ready are marked too. */
  errorIds?: readonly Id[];
  labels?: FormStepsLabels;
  className?: string;
}) {
  const total = steps.steps.length;

  return (
    <nav aria-label={labels.nav} className={className}>
      <ol className="flex items-start">
        {steps.steps.map((step, index) => {
          const current = index === steps.index;
          const done = !current && index <= steps.reached;
          const error = errorIds.includes(step.id) || steps.notReadyIds.includes(step.id);
          return (
            <li key={step.id} className="relative flex min-w-0 flex-1 justify-center">
              {/* The line to the next step, between the two numbers' edges
                  (each step is an equal share, its number in the middle). */}
              {index < total - 1 && (
                <span
                  aria-hidden
                  className="bg-border absolute top-3 right-[calc(-50%+1.25rem)] left-[calc(50%+1.25rem)] h-px"
                />
              )}
              <button
                type="button"
                aria-current={current ? "step" : undefined}
                disabled={current || !steps.canOpen(index)}
                onClick={() => void steps.goTo(step.id)}
                className="focus-visible:ring-ring/50 flex max-w-full min-w-0 flex-col items-center gap-1.5 rounded-md px-1 text-xs outline-none focus-visible:ring-3 enabled:cursor-pointer sm:text-sm"
              >
                <span
                  className={twMerge(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
                    current && "border-primary bg-primary text-primary-foreground",
                    done && "border-primary text-primary",
                    error && "border-destructive text-destructive bg-transparent",
                  )}
                >
                  {done && !error ? <CheckIcon className="size-3.5" aria-hidden /> : index + 1}
                </span>
                <span
                  className={twMerge(
                    "max-w-full truncate",
                    current ? "font-medium" : "text-muted-foreground",
                    error && "text-destructive",
                  )}
                >
                  {step.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      {/* Says where a screen reader user has landed after Next or Back. */}
      <p className="sr-only" aria-live="polite">
        {labels.stepOf(steps.index + 1, total, steps.current.title)}
      </p>
    </nav>
  );
}

/**
 * One step's fields. Every step stays mounted, so what was typed (and a
 * lazily loaded part, like a map) survives moving between them; only the
 * current one shows. A group named by the step's title.
 */
export function FormStepPanel<Id extends string>({
  steps,
  id,
  className,
  children,
}: {
  steps: Steps<Id>;
  id: Id;
  className?: string;
  children: ReactNode;
}) {
  const step = steps.steps.find((candidate) => candidate.id === id);
  const current = steps.current.id === id;
  return (
    <div
      role="group"
      aria-label={step?.title}
      hidden={!current}
      className={twMerge(current && "flex flex-col gap-5", className)}
    >
      {children}
    </div>
  );
}
