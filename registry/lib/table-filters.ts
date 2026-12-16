// A table's filters, and how they're kept in the address (search params): pure,
// framework-free, shared by data-table-filters (the drawer and the chips) and
// use-table-filters (the address). A list is comma-separated (`department=d1,d2`),
// one value is itself (`status=active`), a date range is two plain dates
// (`joinedFrom=2026-01-01&joinedTo=2026-06-30`, either one alone), and a number
// range two numbers (`amountFrom=5000&amountTo=10000`).

export type FilterOption = { value: string; label: string };

type FieldBase = {
  /** Its name in the address: short, and stable even if its label changes. */
  key: string;
  label: string;
};

export type FilterField =
  | (FieldBase & {
      /** Several of a list. */
      kind: "many";
      options: FilterOption[];
      /** A search above a long list. */
      searchable?: boolean;
      aliases?: Record<string, string>;
    })
  | (FieldBase & {
      /** One of a list, or any. */
      kind: "one";
      options: FilterOption[];
      /** Older values the address may still have, and what they mean now. */
      aliases?: Record<string, string>;
    })
  | (FieldBase & {
      /** Between two days, either end open. */
      kind: "dateRange";
    })
  | (FieldBase & {
      /** Between two numbers (0 or more), either end open. */
      kind: "numberRange";
      /** Before each number in its chip, e.g. "₹". */
      prefix?: string;
    })
  | (FieldBase & {
      /**
       * Several, found by a search as you type (too many to list): values are ids,
       * kept whatever `options` holds.
       */
      kind: "search";
      search: (query: string, signal: AbortSignal) => Promise<FilterOption[]>;
      /** Labels for the values in hand (the page looks them up), for the chips. */
      options: FilterOption[];
      minQueryLength?: number;
    });

/** Days as YYYY-MM-DD, in no time zone; or, for a number range, numbers as text. */
export type DateRangeValue = { from?: string; to?: string };
export type NumberRangeValue = { from?: string; to?: string };

export type FilterValue = string[] | string | DateRangeValue;
export type FilterValues = Record<string, FilterValue | undefined>;

/** A filter that's on, for its chip: the chosen options' labels, or its range. */
export type ActiveFilter = {
  key: string;
  label: string;
  values: string[];
  range?: DateRangeValue;
  numberRange?: NumberRangeValue;
  prefix?: string;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const NUMBER = /^\d+(\.\d+)?$/;

/** A number of 0 or more, as text: "5000", "10000.50". */
export function isAmount(text: string | null | undefined): text is string {
  return Boolean(text && NUMBER.test(text));
}

/** A real day, as YYYY-MM-DD: not "2026-02-30". */
export function isDay(text: string | null | undefined): text is string {
  if (!text || !DAY.test(text)) return false;
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

const known = (
  field: { options: FilterOption[]; aliases?: Record<string, string> },
  value: string,
) => {
  const meant = field.aliases?.[value] ?? value;
  // While its options load, any value is taken: the page checks again once they're in.
  if (field.options.length === 0) return meant;
  return field.options.some((option) => option.value === meant) ? meant : undefined;
};

const fromKey = (key: string) => `${key}From`;
const toKey = (key: string) => `${key}To`;

/** The filters in the address, leaving out anything it doesn't know. */
export function readFilters(fields: FilterField[], params: URLSearchParams): FilterValues {
  const values: FilterValues = {};
  for (const field of fields) {
    if (field.kind === "dateRange" || field.kind === "numberRange") {
      const valid = field.kind === "dateRange" ? isDay : isAmount;
      const from = params.get(fromKey(field.key));
      const to = params.get(toKey(field.key));
      const range: DateRangeValue = {};
      if (valid(from)) range.from = from;
      if (valid(to)) range.to = to;
      if (range.from || range.to) values[field.key] = range;
      continue;
    }

    const raw = params.get(field.key);
    if (!raw) continue;
    if (field.kind === "search") {
      const chosen = [...new Set(raw.split(",").map((each) => each.trim()))].filter(Boolean);
      if (chosen.length > 0) values[field.key] = chosen;
    } else if (field.kind === "many") {
      const chosen = [
        ...new Set(raw.split(",").flatMap((each) => known(field, each.trim()) ?? [])),
      ].filter(Boolean);
      if (chosen.length > 0) values[field.key] = chosen;
    } else {
      const chosen = known(field, raw.trim());
      if (chosen) values[field.key] = chosen;
    }
  }
  return values;
}

/**
 * The address with these filters, and nothing else changed: every field's key is
 * set or cleared, other params stay, and the cursor goes (the first page of the new
 * results).
 */
export function writeFilters(
  fields: FilterField[],
  params: URLSearchParams,
  values: FilterValues,
): URLSearchParams {
  const next = new URLSearchParams(params);
  next.delete("after");
  next.delete("before");
  for (const field of fields) {
    const value = values[field.key];
    if (field.kind === "dateRange" || field.kind === "numberRange") {
      const valid = field.kind === "dateRange" ? isDay : isAmount;
      const range = (value ?? {}) as DateRangeValue;
      setOrDelete(next, fromKey(field.key), valid(range.from) ? range.from : undefined);
      setOrDelete(next, toKey(field.key), valid(range.to) ? range.to : undefined);
    } else if (field.kind === "many" || field.kind === "search") {
      const list = Array.isArray(value) ? value.filter(Boolean) : [];
      setOrDelete(next, field.key, list.length > 0 ? list.join(",") : undefined);
    } else {
      setOrDelete(next, field.key, typeof value === "string" && value ? value : undefined);
    }
  }
  return next;
}

function setOrDelete(params: URLSearchParams, key: string, value: string | undefined) {
  if (value === undefined) params.delete(key);
  else params.set(key, value);
}

/** Whether a field's value narrows anything. */
export function isActive(value: FilterValue | undefined): boolean {
  if (value === undefined) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "string") return value !== "";
  return Boolean(value.from || value.to);
}

/** The filters that are on, in the fields' order, labelled for their chips. */
export function activeFilters(fields: FilterField[], values: FilterValues): ActiveFilter[] {
  return fields.flatMap((field) => {
    const value = values[field.key];
    if (!isActive(value)) return [];
    if (field.kind === "dateRange") {
      return [{ key: field.key, label: field.label, values: [], range: value as DateRangeValue }];
    }
    if (field.kind === "numberRange") {
      return [
        {
          key: field.key,
          label: field.label,
          values: [],
          numberRange: value as NumberRangeValue,
          ...(field.prefix ? { prefix: field.prefix } : {}),
        },
      ];
    }
    const chosen = Array.isArray(value) ? value : [value as string];
    const labels = chosen.map(
      (each) => field.options.find((option) => option.value === each)?.label ?? each,
    );
    return [{ key: field.key, label: field.label, values: labels }];
  });
}
