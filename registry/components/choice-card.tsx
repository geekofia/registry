import { useId, type ReactNode } from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { twMerge } from "tailwind-merge";

/**
 * Choices as cards, one picked (shadcn's radio-group "choice card", as a
 * component): Base UI's radio group. Takes its props (`value`,
 * `defaultValue`, `onValueChange`, `disabled`, `name`, …); name it with
 * `aria-label` or `aria-labelledby`.
 */
export function ChoiceCardGroup({
  className,
  ...props
}: RadioGroup.Props & { className?: string }) {
  return <RadioGroup className={twMerge("grid w-full gap-3", className)} {...props} />;
}

/**
 * One choice: a bordered card with an optional icon, a title (and badges
 * beside it), a description, and the radio on the right. The whole card
 * picks it; the picked one is tinted.
 */
export function ChoiceCard({
  value,
  title,
  description,
  icon,
  badge,
  disabled,
  className,
}: {
  value: string;
  title: ReactNode;
  description?: ReactNode;
  /** An icon (16px), shown in a tile that takes the primary colour when picked. */
  icon?: ReactNode;
  /** Beside the title: "Recommended", "Current". */
  badge?: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={twMerge(
        "group/choice-card has-data-checked:border-primary/30 has-data-checked:bg-primary/5 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10 has-[:focus-visible]:border-ring has-[:focus-visible]:ring-ring/50 not-has-data-disabled:hover:bg-accent/40 flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors has-data-disabled:cursor-default has-[:focus-visible]:ring-[3px]",
        className,
      )}
    >
      {icon && (
        <span className="bg-muted text-muted-foreground group-has-data-checked/choice-card:bg-primary/10 group-has-data-checked/choice-card:text-primary flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors [&_svg]:size-4">
          {icon}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex flex-wrap items-center gap-2 text-sm leading-snug font-medium">
          {title}
          {badge}
        </span>
        {description && (
          <span className="text-muted-foreground text-sm leading-normal">{description}</span>
        )}
      </span>
      <Radio.Root
        id={id}
        value={value}
        disabled={disabled}
        className="border-input data-checked:border-primary data-checked:bg-primary dark:bg-input/30 dark:data-checked:bg-primary relative mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors outline-none focus-visible:outline-none data-disabled:opacity-50"
      >
        <Radio.Indicator className="bg-primary-foreground size-2 rounded-full" />
      </Radio.Root>
    </label>
  );
}
