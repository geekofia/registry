import { useMemo } from "react";
import {
  activeFilters,
  isActive,
  readFilters,
  writeFilters,
  type FilterField,
  type FilterValues,
} from "@/lib/table-filters";

/** Search params and a way to update them, as any router gives them. */
type SearchParamsState = [
  URLSearchParams,
  (update: (previous: URLSearchParams) => URLSearchParams) => void,
];

/**
 * A table's filters, kept in the URL beside its search, sort and cursor: read from
 * it (leaving out values it doesn't know), and written all at once on apply, back
 * to the first page. Pass your router's search params state, e.g. react-router's
 * `useTableFilters(useSearchParams(), fields)`, and `fields` as data-table-filters
 * takes them.
 */
export function useTableFilters(
  [searchParams, setSearchParams]: SearchParamsState,
  fields: FilterField[],
) {
  const values = useMemo(() => readFilters(fields, searchParams), [fields, searchParams]);
  const active = useMemo(() => activeFilters(fields, values), [fields, values]);

  return {
    /** What's on, by field key, for the page's query and its export. */
    values,
    /** The filters that are on, labelled, for the chips. */
    active,
    count: Object.values(values).filter(isActive).length,
    /** Every field at once: those left out are cleared. */
    apply: (next: FilterValues) =>
      setSearchParams((previous) => writeFilters(fields, previous, next)),
    /** One field, or all of them. */
    clear: (key?: string) =>
      setSearchParams((previous) =>
        writeFilters(
          fields,
          previous,
          key ? { ...readFilters(fields, previous), [key]: undefined } : {},
        ),
      ),
  };
}
