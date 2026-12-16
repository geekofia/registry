import { useState } from "react";
import { Popover } from "@base-ui/react/popover";
import { CalendarIcon } from "lucide-react";
import { DayPicker, type DateRange } from "react-day-picker";
import { twMerge } from "tailwind-merge";
import { useMediaQuery } from "@/hooks/use-media-query";

/** Days as YYYY-MM-DD, either end open. */
export type DayRange = { from?: string; to?: string };

export type DateRangePickerLabels = {
  anyTime: string;
  from: (day: string) => string;
  until: (day: string) => string;
  clear: string;
};

const ENGLISH: DateRangePickerLabels = {
  anyTime: "Any time",
  from: (day) => `From ${day}`,
  until: (day) => `Until ${day}`,
  clear: "Clear",
};

/** Classes for its parts, winning over its own. */
export type DateRangePickerClassNames = {
  trigger?: string;
  popup?: string;
};

// A plain day, at local midnight: what the calendar shows, without a time zone's shift.
const toDate = (day: string) => {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
};
const toDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** A range in words, as the picker's button says it: "10–15 Jun 2026", "From 10 Jun 2026". */
export function describeDayRange(
  value: DayRange,
  { locale, labels = ENGLISH }: { locale?: string; labels?: DateRangePickerLabels } = {},
) {
  const format = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const from = value.from ? toDate(value.from) : undefined;
  const to = value.to ? toDate(value.to) : undefined;
  if (from && to) return format.formatRange(from, to);
  if (from) return labels.from(format.format(from));
  if (to) return labels.until(format.format(to));
  return labels.anyTime;
}

/**
 * Picking two days, as shadcn's range date picker: a button saying the range,
 * opening a calendar (two months from `md` up, one below) to pick a start and then
 * an end. Days are plain YYYY-MM-DD strings, either end open; labels follow the
 * browser's locale (or `locale`), through Intl, so it needs no date library.
 */
export function DateRangePicker({
  id,
  value,
  onChange,
  defaultMonth,
  locale,
  labels = ENGLISH,
  classNames = {},
}: {
  id?: string;
  value: DayRange;
  onChange: (value: DayRange) => void;
  /** The month to open on when nothing's picked, as a YYYY-MM-DD day in it. */
  defaultMonth?: string;
  locale?: string;
  labels?: DateRangePickerLabels;
  classNames?: DateRangePickerClassNames;
}) {
  const [open, setOpen] = useState(false);
  const wide = useMediaQuery("(min-width: 48rem)");
  const from = value.from ? toDate(value.from) : undefined;
  const to = value.to ? toDate(value.to) : undefined;
  const label = describeDayRange(value, { locale, labels });

  const pick = (range: DateRange | undefined) => {
    const next: DayRange = {};
    if (range?.from) next.from = toDay(range.from);
    if (range?.to && (!range.from || range.to.getTime() !== range.from.getTime()))
      next.to = toDay(range.to);
    onChange(next);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        id={id}
        className={twMerge(
          "border-input hover:bg-muted inline-flex h-9 w-full items-center justify-start gap-2 rounded-lg border px-3 text-left text-sm font-normal pointer-coarse:h-11 [&_svg]:size-4 [&_svg]:shrink-0",
          !from && !to && "text-muted-foreground",
          classNames.trigger,
        )}
      >
        <CalendarIcon aria-hidden />
        {label}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={4} align="start" className="z-50">
          <Popover.Popup
            className={twMerge(
              "bg-popover text-popover-foreground rounded-xl border p-3 shadow-md outline-none",
              classNames.popup,
            )}
          >
            <DayPicker
              mode="range"
              selected={{ from, to }}
              onSelect={pick}
              numberOfMonths={wide ? 2 : 1}
              defaultMonth={from ?? to ?? (defaultMonth ? toDate(defaultMonth) : undefined)}
              classNames={{
                months: "relative flex flex-col gap-4 md:flex-row",
                month: "flex flex-col gap-3",
                month_caption: "flex h-8 items-center justify-center text-sm font-medium",
                nav: "absolute inset-x-0 top-0 flex items-center justify-between",
                button_previous:
                  "hover:bg-muted inline-flex size-8 items-center justify-center rounded-lg disabled:opacity-50",
                button_next:
                  "hover:bg-muted inline-flex size-8 items-center justify-center rounded-lg disabled:opacity-50",
                weekdays: "flex",
                weekday: "text-muted-foreground w-9 text-[0.8rem] font-normal",
                week: "mt-1 flex",
                day: "size-9 p-0 text-center text-sm",
                day_button:
                  "hover:bg-muted inline-flex size-9 items-center justify-center rounded-lg outline-none focus-visible:ring-2",
                today: "font-semibold",
                outside: "text-muted-foreground opacity-50",
                range_start: "[&>button]:bg-primary [&>button]:text-primary-foreground",
                range_end: "[&>button]:bg-primary [&>button]:text-primary-foreground",
                range_middle: "bg-muted [&>button]:rounded-none",
                selected: "",
              }}
            />
            {(from || to) && (
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  className="hover:bg-muted rounded-lg px-3 py-1.5 text-sm font-medium"
                  onClick={() => {
                    onChange({});
                    setOpen(false);
                  }}
                >
                  {labels.clear}
                </button>
              </div>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
