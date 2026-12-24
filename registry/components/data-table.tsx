import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

export const dataTableFeatures = tableFeatures({ rowSortingFeature });

export type DataTableColumn<TData extends RowData> = ColumnDef<
  typeof dataTableFeatures,
  TData,
  unknown
>;

export type DataTableLabels = {
  loading: string;
  error: string;
  previous: string;
  next: string;
};

const ENGLISH: DataTableLabels = {
  loading: "Loading…",
  error: "Couldn't load this.",
  previous: "Previous",
  next: "Next",
};

/** Classes for its parts, winning over its own. */
export type DataTableClassNames = {
  search?: string;
  frame?: string;
  head?: string;
  cell?: string;
  footer?: string;
  pageButton?: string;
};

/**
 * A column's `meta`: `className` for its header and cells (e.g. "hidden
 * md:table-cell"), and `align: "end"` to line them up at the end, as for
 * numbers.
 */
export type DataTableColumnMeta = { className?: string; align?: "start" | "end" };

const columnMeta = (columnDef: { meta?: unknown }) =>
  (columnDef.meta as DataTableColumnMeta | undefined) ?? {};

/** A column's own class, and its alignment. */
const columnClassName = (columnDef: { meta?: unknown }) => {
  const meta = columnMeta(columnDef);
  return twMerge(meta.align === "end" && "text-right", meta.className);
};

/** Who sorts the rows: the server (the caller asks it for each sort), or the table itself. */
export type DataTableSortMode = "server" | "client";

// A click on any of these, or inside one, is theirs, not the row's. Base UI and Radix draw
// checkboxes, switches and radios as spans or buttons with a role, not inputs.
const INTERACTIVE =
  "a, button, input, select, textarea, [role='menuitem'], [role='checkbox'], [role='switch'], [role='radio']";
const CELL = "px-3 py-2.5 align-middle";
const PAGE =
  "border-input hover:bg-muted inline-flex h-8 items-center gap-1 rounded-lg border px-3 text-sm font-medium disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 pointer-coarse:h-10";

/** A list loaded whole sorts by each column's value (accessorKey or accessorFn). */
const valueOf = <TData,>(
  column: DataTableColumn<TData & RowData>,
  row: TData,
  index: number,
): unknown => {
  const def = column as {
    accessorFn?: (row: TData, index: number) => unknown;
    accessorKey?: string;
  };
  if (def.accessorFn) return def.accessorFn(row, index);
  if (def.accessorKey) {
    return def.accessorKey
      .split(".")
      .reduce<unknown>((value, key) => (value as Record<string, unknown> | null)?.[key], row);
  }
  return undefined;
};

const isEmpty = (value: unknown) =>
  value == null || (typeof value === "string" && value.trim() === "");

// Text case-insensitively and naturally ("Item 2" before "Item 10"); ISO
// dates sort right as text too.
const TEXT = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

const compare = (a: unknown, b: unknown) => {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  return TEXT.compare(String(a), String(b));
};

/**
 * The rows in the sorting's order: empty values (null, undefined, "") last
 * whichever way, and rows that tie keep the order they came in.
 */
function sortRows<TData extends RowData>(
  data: TData[],
  sorting: SortingState,
  columns: DataTableColumn<TData>[],
): TData[] {
  const keys = sorting.flatMap(({ id, desc }) => {
    const column = columns.find(
      (each) => (each.id ?? (each as { accessorKey?: string }).accessorKey) === id,
    );
    return column ? [{ column, desc }] : [];
  });
  if (keys.length === 0) return data;

  return data
    .map((row, index) => ({ row, index }))
    .sort((left, right) => {
      for (const { column, desc } of keys) {
        const a = valueOf(column, left.row, left.index);
        const b = valueOf(column, right.row, right.index);
        if (isEmpty(a) || isEmpty(b)) {
          if (isEmpty(a) && isEmpty(b)) continue;
          return isEmpty(a) ? 1 : -1;
        }
        const order = compare(a, b);
        if (order !== 0) return desc ? -order : order;
      }
      return left.index - right.index;
    })
    .map(({ row }) => row);
}

/**
 * A table of rows, sorted one of two ways (`sortMode`):
 * - `"server"` (the default), for a list that comes a page at a time: search,
 *   sorting and pages are the caller's (kept in the URL with
 *   use-cursor-table-params, say), the server sorts, and pages go next and
 *   previous, as with cursor pagination. Sorting a page here would only
 *   shuffle that page.
 * - `"client"`, for a list loaded whole: the table sorts the rows itself, by
 *   each column's value, every column starting ascending. Its sorting is its
 *   own (from `defaultSorting`) unless `sorting` is given.
 *
 * Search shows with `onSearchChange`, and is debounced; the page buttons show
 * with `onNextPage` or `onPreviousPage`. Columns are TanStack Table's, with
 * `meta: { className }` to hide one on a phone and `meta: { align: "end" }`
 * for numbers. `getRowId` keeps each row's
 * identity through sorting. `footer` (rows of cells, e.g. totals) stays
 * below the rows however they're sorted. `onRowClick` makes rows clickable;
 * give each a real link too, for keyboards.
 */
export function DataTable<TData extends RowData>({
  columns,
  data,
  sortMode = "server",
  defaultSorting,
  getRowId,
  isLoading = false,
  isError = false,
  search,
  searchPlaceholder,
  onSearchChange,
  filters,
  sorting,
  onSortingChange,
  hasNextPage,
  hasPreviousPage,
  onNextPage,
  onPreviousPage,
  emptyMessage,
  footer,
  onRowClick,
  labels = ENGLISH,
  classNames = {},
}: {
  columns: DataTableColumn<TData>[];
  data: TData[];
  /** Who sorts the rows; `"client"` only for a list loaded whole. */
  sortMode?: DataTableSortMode;
  /** With `sortMode="client"` and no `sorting`: the order it starts in. */
  defaultSorting?: SortingState;
  /** Each row's id, kept through sorting (React's key, and `data-row-id`). */
  getRowId?: (row: TData, index: number) => string;
  isLoading?: boolean;
  isError?: boolean;
  search?: string;
  searchPlaceholder?: string;
  /** Shows the search box. */
  onSearchChange?: (value: string) => void;
  /** Beside the search, e.g. a filter. */
  filters?: ReactNode;
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  /** With `onPreviousPage`, shows the page buttons. */
  onNextPage?: () => void;
  onPreviousPage?: () => void;
  emptyMessage: string;
  /** Rows below the body (`<tr>`s, e.g. totals), shown with rows to show. */
  footer?: ReactNode;
  onRowClick?: (row: TData) => void;
  labels?: DataTableLabels;
  classNames?: DataTableClassNames;
}) {
  const [searchInput, setSearchInput] = useState(search ?? "");
  const [committedSearch, setCommittedSearch] = useState(search ?? "");
  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const firstRender = useRef(true);

  // Follows the caller's search when it changes from outside (the URL, Back),
  // adjusting state during render rather than in an effect.
  if (search !== undefined && search !== committedSearch) {
    setCommittedSearch(search);
    setSearchInput(search);
  }

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    onSearchChange?.(debouncedSearch);
    // onSearchChange may not be memoized by callers; the debounced value is the trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Its own sorting, unless the caller keeps it.
  const [ownSorting, setOwnSorting] = useState<SortingState>(defaultSorting ?? []);
  const currentSorting = sorting ?? ownSorting;
  const client = sortMode === "client";
  const rowsInOrder = useMemo(
    () => (client ? sortRows(data, currentSorting, columns) : data),
    [client, data, currentSorting, columns],
  );

  const table = useTable({
    features: dataTableFeatures,
    data: rowsInOrder,
    columns,
    getRowId,
    state: { sorting: currentSorting },
    // The rows arrive in order: sorted by the server, or by sortRows above.
    manualSorting: true,
    // Server mode sorts only through a caller that asks the server.
    enableSorting: client || onSortingChange !== undefined,
    // Ascending first, numbers and dates too.
    ...(client ? { sortDescFirst: false } : {}),
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(currentSorting) : updater;
      if (sorting === undefined) setOwnSorting(next);
      onSortingChange?.(next);
    },
  });
  const rows = table.getRowModel().rows;

  const message = (text: string) => (
    <tr>
      <td colSpan={columns.length} className="text-muted-foreground h-24 text-center">
        {text}
      </td>
    </tr>
  );

  return (
    <div className="flex flex-col gap-4">
      {(onSearchChange || filters) && (
        <div className="flex flex-wrap items-center gap-2">
          {onSearchChange && (
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className={twMerge(
                "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-xl border bg-transparent px-3 text-sm outline-none focus-visible:ring-[3px] sm:max-w-sm pointer-coarse:h-11",
                classNames.search,
              )}
            />
          )}
          {filters}
        </div>
      )}

      <div className={twMerge("overflow-x-auto rounded-lg border", classNames.frame)}>
        <table className="w-full caption-bottom text-sm">
          <thead className="[&_tr]:border-b">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const column = header.column;
                  const className = twMerge(
                    "text-muted-foreground h-10 px-3 text-left align-middle font-medium whitespace-nowrap",
                    classNames.head,
                    columnClassName(column.columnDef),
                  );
                  if (header.isPlaceholder) return <th key={header.id} className={className} />;
                  if (!column.getCanSort()) {
                    return (
                      <th key={header.id} className={className}>
                        <table.FlexRender header={header} />
                      </th>
                    );
                  }
                  const direction = column.getIsSorted();
                  const Sort =
                    direction === "asc"
                      ? ArrowUpIcon
                      : direction === "desc"
                        ? ArrowDownIcon
                        : ArrowUpDownIcon;
                  return (
                    <th
                      key={header.id}
                      className={className}
                      aria-sort={
                        direction === "asc"
                          ? "ascending"
                          : direction === "desc"
                            ? "descending"
                            : undefined
                      }
                    >
                      <button
                        type="button"
                        onClick={column.getToggleSortingHandler()}
                        className={twMerge(
                          "hover:text-foreground flex items-center gap-1.5 select-none",
                          columnMeta(column.columnDef).align === "end" && "ml-auto",
                        )}
                      >
                        <table.FlexRender header={header} />
                        <Sort className={`size-3.5 ${direction ? "" : "opacity-60"}`} aria-hidden />
                      </button>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="[&_tr:last-child]:border-0">
            {isLoading
              ? message(labels.loading)
              : isError
                ? message(labels.error)
                : rows.length === 0
                  ? message(emptyMessage)
                  : rows.map((row) => (
                      <tr
                        key={row.id}
                        data-row-id={row.id}
                        className={`hover:bg-muted/50 border-b transition-colors ${onRowClick ? "cursor-pointer" : ""}`}
                        onClick={
                          onRowClick
                            ? (event) => {
                                // Links, buttons and (portalled) menu items in a row act on their own.
                                if ((event.target as HTMLElement).closest(INTERACTIVE)) return;
                                onRowClick(row.original);
                              }
                            : undefined
                        }
                      >
                        {row.getAllCells().map((cell) => (
                          <td
                            key={cell.id}
                            className={twMerge(
                              CELL,
                              classNames.cell,
                              columnClassName(cell.column.columnDef),
                            )}
                          >
                            <table.FlexRender cell={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
          </tbody>
          {footer && !isLoading && !isError && rows.length > 0 && (
            <tfoot className={twMerge("bg-muted/50 border-t font-medium", classNames.footer)}>
              {footer}
            </tfoot>
          )}
        </table>
      </div>

      {(onNextPage || onPreviousPage) && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            className={twMerge(PAGE, classNames.pageButton)}
            onClick={onPreviousPage}
            disabled={!hasPreviousPage}
          >
            <ChevronLeftIcon aria-hidden />
            {labels.previous}
          </button>
          <button
            type="button"
            className={twMerge(PAGE, classNames.pageButton)}
            onClick={onNextPage}
            disabled={!hasNextPage}
          >
            {labels.next}
            <ChevronRightIcon aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
