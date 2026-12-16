import { useState } from "react";
import { Drawer } from "@base-ui/react/drawer";
import { DownloadIcon, ListFilterIcon, XIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import {
  AsyncMultiSelect,
  type AsyncMultiSelectLabels,
  type Option,
} from "@/components/async-multi-select";
import {
  DateRangePicker,
  describeDayRange,
  type DateRangePickerLabels,
} from "@/components/date-range-picker";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  isActive,
  type ActiveFilter,
  type DateRangeValue,
  type FilterField,
  type FilterOption,
  type NumberRangeValue,
  type FilterValues,
} from "@/lib/table-filters";

export type DataTableFiltersLabels = {
  filters: string;
  filtersOn: (count: number) => string;
  title: string;
  description: string;
  apply: string;
  reset: string;
  close: string;
  any: string;
  search: (field: string) => string;
  noMatch: string;
  export: string;
  exporting: string;
  remove: (field: string) => string;
  clearAll: string;
  /** A number range's two boxes, named after its field: "Amount from", "Amount to". */
  numberFrom: (field: string) => string;
  numberTo: (field: string) => string;
  /** A number range with one end, in its chip: "From ₹5,000", "Up to ₹10,000". */
  atLeast: (amount: string) => string;
  atMost: (amount: string) => string;
  dateRange?: DateRangePickerLabels;
  /** A searched list's picker (the async multi-select). */
  picker?: AsyncMultiSelectLabels;
};

const ENGLISH: DataTableFiltersLabels = {
  filters: "Filters",
  filtersOn: (count) => `Filters (${count} on)`,
  title: "Filters",
  description: "Pick what to show, then apply.",
  apply: "Apply",
  reset: "Reset",
  close: "Close",
  any: "Any",
  search: (field) => `Search ${field}`,
  noMatch: "No matches.",
  export: "Export",
  exporting: "Exporting…",
  remove: (field) => `Remove the ${field} filter`,
  clearAll: "Clear all",
  numberFrom: (field) => `${field} from`,
  numberTo: (field) => `${field} to`,
  atLeast: (amount) => `From ${amount}`,
  atMost: (amount) => `Up to ${amount}`,
};

/** A number range in words, as its chip says it: "₹5,000 – ₹10,000", "Up to 500". */
function describeNumberRange(
  range: NumberRangeValue,
  {
    prefix = "",
    locale,
    labels,
  }: { prefix?: string; locale?: string; labels: DataTableFiltersLabels },
) {
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const say = (text: string) => `${prefix}${format.format(Number(text))}`;
  if (range.from && range.to) return `${say(range.from)} – ${say(range.to)}`;
  if (range.from) return labels.atLeast(say(range.from));
  return labels.atMost(say(range.to ?? "0"));
}

/** Classes for its parts, winning over its own. */
export type DataTableFiltersClassNames = {
  button?: string;
  popup?: string;
  field?: string;
  apply?: string;
};

const BUTTON =
  "border-input hover:bg-muted inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-medium disabled:pointer-events-none disabled:opacity-50 pointer-coarse:h-11 [&_svg]:size-4";

/**
 * A table's filters in a drawer, from the right at `md` and up and the bottom
 * below, opened by a Filters button saying how many are on; and, with `onExport`,
 * an Export button beside it. Filters are picked in the drawer and take effect on
 * Apply, all at once; closing it drops what was picked, and Reset clears them all.
 * Each field is several of a list (with a search when `searchable`), one of a
 * list (or any), or a date range. It knows nothing of the address or the server:
 * values in, values out (use-table-filters keeps them in the URL).
 */
export function DataTableFilters({
  fields,
  values,
  onApply,
  onExport,
  exporting = false,
  locale,
  labels = ENGLISH,
  classNames = {},
}: {
  fields: FilterField[];
  values: FilterValues;
  onApply: (values: FilterValues) => void;
  onExport?: () => void;
  exporting?: boolean;
  locale?: string;
  labels?: DataTableFiltersLabels;
  classNames?: DataTableFiltersClassNames;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<FilterValues>(values);
  const wide = useMediaQuery("(min-width: 48rem)");
  const count = Object.values(values).filter(isActive).length;

  const change = (next: boolean) => {
    // Each opening starts from what's applied: an earlier, unapplied pick is gone.
    if (next) setDraft(values);
    setOpen(next);
  };
  const set = (key: string, value: FilterValues[string]) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const done = (next: FilterValues) => {
    onApply(Object.fromEntries(Object.entries(next).filter(([, value]) => isActive(value))));
    setOpen(false);
  };

  return (
    <div className="flex shrink-0 gap-2">
      <Drawer.Root open={open} onOpenChange={change} swipeDirection={wide ? "right" : "down"}>
        <Drawer.Trigger className={twMerge(BUTTON, classNames.button)}>
          <ListFilterIcon aria-hidden />
          {count > 0 ? labels.filtersOn(count) : labels.filters}
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Drawer.Viewport className="fixed inset-0 z-50">
            <Drawer.Popup
              className={twMerge(
                "bg-popover text-popover-foreground fixed z-50 flex flex-col border text-sm shadow-lg transition-transform duration-300 ease-out outline-none",
                wide
                  ? "inset-y-2 right-2 w-96 max-w-[calc(100vw-1rem)] rounded-2xl data-ending-style:translate-x-[calc(100%+1rem)] data-starting-style:translate-x-[calc(100%+1rem)]"
                  : "inset-x-0 bottom-0 max-h-[calc(100dvh-4rem)] rounded-t-2xl data-ending-style:translate-y-full data-starting-style:translate-y-full",
                classNames.popup,
              )}
            >
              <Drawer.Content className="flex min-h-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2 p-4 pb-2">
                  <div className="flex flex-col gap-0.5">
                    <Drawer.Title className="text-base font-semibold">{labels.title}</Drawer.Title>
                    <Drawer.Description className="text-muted-foreground text-xs">
                      {labels.description}
                    </Drawer.Description>
                  </div>
                  <Drawer.Close
                    aria-label={labels.close}
                    className="hover:bg-muted inline-flex size-8 items-center justify-center rounded-lg [&_svg]:size-4"
                  >
                    <XIcon aria-hidden />
                  </Drawer.Close>
                </div>
                <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-2">
                  {fields.map((field) => (
                    <FilterFieldInput
                      key={field.key}
                      field={field}
                      value={draft[field.key]}
                      onChange={(value) => set(field.key, value)}
                      locale={locale}
                      labels={labels}
                      className={classNames.field}
                    />
                  ))}
                </div>
                <div className="flex gap-2 border-t p-4">
                  <button
                    type="button"
                    className={twMerge(BUTTON, "flex-1 justify-center")}
                    onClick={() => done({})}
                  >
                    {labels.reset}
                  </button>
                  <button
                    type="button"
                    className={twMerge(
                      "bg-primary text-primary-foreground inline-flex h-9 flex-1 items-center justify-center rounded-lg px-3 text-sm font-medium hover:opacity-90 pointer-coarse:h-11",
                      classNames.apply,
                    )}
                    onClick={() => done(draft)}
                  >
                    {labels.apply}
                  </button>
                </div>
              </Drawer.Content>
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.Root>
      {onExport && (
        <button
          type="button"
          className={twMerge(BUTTON, classNames.button)}
          onClick={onExport}
          disabled={exporting}
        >
          <DownloadIcon aria-hidden />
          {exporting ? labels.exporting : labels.export}
        </button>
      )}
    </div>
  );
}

function FilterFieldInput({
  field,
  value,
  onChange,
  locale,
  labels,
  className,
}: {
  field: FilterField;
  value: FilterValues[string];
  onChange: (value: FilterValues[string]) => void;
  locale?: string;
  labels: DataTableFiltersLabels;
  className?: string;
}) {
  const [query, setQuery] = useState("");
  const id = `filter-${field.key}`;

  if (field.kind === "dateRange") {
    return (
      <div className={twMerge("flex flex-col gap-2", className)}>
        <label htmlFor={id} className="font-medium">
          {field.label}
        </label>
        <DateRangePicker
          id={id}
          value={(value as DateRangeValue | undefined) ?? {}}
          onChange={onChange}
          locale={locale}
          labels={labels.dateRange}
        />
      </div>
    );
  }

  if (field.kind === "numberRange") {
    const range = (value as NumberRangeValue | undefined) ?? {};
    const box = (end: "from" | "to") => (
      <input
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        aria-label={(end === "from" ? labels.numberFrom : labels.numberTo)(field.label)}
        placeholder={end === "from" ? "0" : "∞"}
        value={range[end] ?? ""}
        onChange={(event) => onChange({ ...range, [end]: event.target.value || undefined })}
        className="border-input h-9 w-full min-w-0 rounded-lg border bg-transparent px-3 text-sm outline-none focus-visible:ring-2"
      />
    );
    return (
      <fieldset className={twMerge("flex flex-col gap-2", className)}>
        <legend className="mb-2 font-medium">{field.label}</legend>
        <div className="flex items-center gap-2">
          {field.prefix && <span className="text-muted-foreground">{field.prefix}</span>}
          {box("from")}
          <span className="text-muted-foreground">–</span>
          {box("to")}
        </div>
      </fieldset>
    );
  }

  if (field.kind === "search") {
    return (
      <SearchField
        id={id}
        field={field}
        value={Array.isArray(value) ? value : []}
        onChange={onChange}
        labels={labels.picker}
        className={className}
      />
    );
  }

  if (field.kind === "one") {
    const chosen = typeof value === "string" ? value : "";
    return (
      <fieldset className={twMerge("flex flex-col gap-2", className)}>
        <legend className="mb-2 font-medium">{field.label}</legend>
        {[{ value: "", label: labels.any }, ...field.options].map((option) => (
          <label key={option.value || "any"} className="flex items-center gap-2">
            <input
              type="radio"
              name={id}
              value={option.value}
              checked={chosen === option.value}
              onChange={() => onChange(option.value || undefined)}
              className="accent-primary size-4"
            />
            {option.label}
          </label>
        ))}
      </fieldset>
    );
  }

  const chosen = Array.isArray(value) ? value : [];
  const term = query.trim().toLowerCase();
  const shown = term
    ? field.options.filter((option) => option.label.toLowerCase().includes(term))
    : field.options;
  const toggle = (option: string, on: boolean) =>
    onChange(on ? [...chosen, option] : chosen.filter((each) => each !== option));

  return (
    <fieldset className={twMerge("flex flex-col gap-2", className)}>
      <legend className="mb-2 font-medium">{field.label}</legend>
      {field.searchable && (
        <input
          type="search"
          aria-label={labels.search(field.label)}
          placeholder={labels.search(field.label)}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="border-input h-9 rounded-lg border bg-transparent px-3 text-sm outline-none focus-visible:ring-2"
        />
      )}
      <div className="flex max-h-56 flex-col gap-2 overflow-y-auto">
        {shown.map((option) => (
          <label key={option.value} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={chosen.includes(option.value)}
              onChange={(event) => toggle(option.value, event.target.checked)}
              className="accent-primary size-4"
            />
            {option.label}
          </label>
        ))}
        {shown.length === 0 && <p className="text-muted-foreground text-xs">{labels.noMatch}</p>}
      </div>
    </fieldset>
  );
}

/**
 * A searched list's field: the registry's async multi-select, its chosen ones named
 * from `field.options` until it learns more from its own searches.
 */
function SearchField({
  id,
  field,
  value,
  onChange,
  labels,
  className,
}: {
  id: string;
  field: Extract<FilterField, { kind: "search" }>;
  value: string[];
  onChange: (value: string[]) => void;
  labels?: AsyncMultiSelectLabels;
  className?: string;
}) {
  const [known, setKnown] = useState<Record<string, string>>({});
  const labelOf = (each: string) =>
    known[each] ?? field.options.find((option) => option.value === each)?.label ?? each;
  const toOption = (option: FilterOption): Option => ({ id: option.value, label: option.label });

  return (
    <div className={twMerge("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="font-medium">
        {field.label}
      </label>
      <AsyncMultiSelect
        id={id}
        value={value.map((each) => ({ id: each, label: labelOf(each) }))}
        onChange={(chosen) => {
          setKnown((current) => ({
            ...current,
            ...Object.fromEntries(chosen.map((each) => [each.id, each.label])),
          }));
          onChange(chosen.map((each) => each.id));
        }}
        search={async (query, signal) => (await field.search(query, signal)).map(toOption)}
        minQueryLength={field.minQueryLength}
        labels={labels}
      />
    </div>
  );
}

/**
 * The filters that are on, as chips above the table ("Department: Sales,
 * Design"), each removable, and Clear all. Nothing while none is on. `active`
 * comes from use-table-filters (or activeFilters).
 */
export function DataTableFilterChips({
  active,
  onRemove,
  onClearAll,
  locale,
  labels = ENGLISH,
  className,
}: {
  active: ActiveFilter[];
  onRemove: (key: string) => void;
  onClearAll: () => void;
  locale?: string;
  labels?: DataTableFiltersLabels;
  className?: string;
}) {
  if (active.length === 0) return null;

  return (
    <div className={twMerge("flex flex-wrap items-center gap-2", className)}>
      {active.map((filter) => (
        <span
          key={filter.key}
          className="bg-muted inline-flex h-7 items-center gap-1 rounded-full pr-1 pl-3 text-xs font-medium"
        >
          <span>
            {filter.label}:{" "}
            {filter.range
              ? describeDayRange(filter.range, { locale, labels: labels.dateRange })
              : filter.numberRange
                ? describeNumberRange(filter.numberRange, { prefix: filter.prefix, locale, labels })
                : filter.values.join(", ")}
          </span>
          <button
            type="button"
            aria-label={labels.remove(filter.label)}
            onClick={() => onRemove(filter.key)}
            className="hover:bg-background inline-flex size-5 items-center justify-center rounded-full [&_svg]:size-3"
          >
            <XIcon aria-hidden />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="text-muted-foreground hover:text-foreground text-xs font-medium underline-offset-2 hover:underline"
      >
        {labels.clearAll}
      </button>
    </div>
  );
}
