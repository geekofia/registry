import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { SortingState } from "@tanstack/react-table";
import { DataTable, type DataTableColumn } from "./data-table";

type Person = { id: string; name: string; email: string };
const PEOPLE: Person[] = [
  { id: "1", name: "Asha", email: "asha@example.com" },
  { id: "2", name: "Ravi", email: "ravi@example.com" },
];
const COLUMNS: DataTableColumn<Person>[] = [
  { accessorKey: "name", header: "Name" },
  {
    accessorKey: "email",
    header: "Email",
    enableSorting: false,
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) => <a href={`mailto:${row.original.email}`}>{row.original.email}</a>,
  },
];

const handlers = () => ({
  onSearchChange: vi.fn(),
  onSortingChange: vi.fn(),
  onNextPage: vi.fn(),
  onPreviousPage: vi.fn(),
  onRowClick: vi.fn(),
});

const Table = (
  props: Partial<Parameters<typeof DataTable<Person>>[0]> & ReturnType<typeof handlers>,
) => {
  const [sorting, setSorting] = useState<SortingState>([]);
  return (
    <DataTable
      columns={COLUMNS}
      data={PEOPLE}
      search=""
      searchPlaceholder="Search people"
      sorting={sorting}
      hasNextPage
      hasPreviousPage={false}
      emptyMessage="No one yet."
      {...props}
      onSortingChange={(next) => {
        props.onSortingChange(next);
        setSorting(next);
      }}
    />
  );
};

describe("DataTable", () => {
  it("shows rows, with each column's class on its header and cells", () => {
    render(<Table {...handlers()} />);
    expect(screen.getAllByRole("row")).toHaveLength(3);
    expect(screen.getByRole("columnheader", { name: "Email" })).toHaveClass(
      "hidden",
      "md:table-cell",
    );
    expect(screen.getByRole("cell", { name: "asha@example.com" })).toHaveClass("md:table-cell");
  });

  it("lets classNames win over its own", () => {
    render(
      <Table {...handlers()} classNames={{ search: "rounded-4xl", pageButton: "rounded-full" }} />,
    );
    expect(screen.getByRole("textbox", { name: "Search people" })).toHaveClass("rounded-4xl");
    expect(screen.getByRole("textbox", { name: "Search people" })).not.toHaveClass("rounded-xl");
    expect(screen.getByRole("button", { name: "Next" })).toHaveClass("rounded-full");
  });

  it("sorts through the caller, showing the direction", async () => {
    const user = userEvent.setup();
    const on = handlers();
    render(<Table {...on} />);
    await user.click(screen.getByRole("button", { name: "Name" }));
    expect(on.onSortingChange).toHaveBeenLastCalledWith([{ id: "name", desc: false }]);
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
  });

  it("searches once typing stops, and follows the caller's search", () => {
    vi.useFakeTimers();
    const on = handlers();
    const { rerender } = render(<Table {...on} />);
    const box = screen.getByRole("textbox", { name: "Search people" });
    act(() => {
      box.focus();
    });
    // Typing with fake timers: change the value directly.
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(box, "as");
      box.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(on.onSearchChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(400));
    expect(on.onSearchChange).toHaveBeenCalledWith("as");

    rerender(<Table {...on} search="ravi" />);
    expect(box).toHaveValue("ravi");
    vi.useRealTimers();
  });

  it("pages next and previous, and shows loading, errors and empty", async () => {
    const user = userEvent.setup();
    const on = handlers();
    const { rerender } = render(<Table {...on} />);
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(on.onNextPage).toHaveBeenCalled();

    rerender(<Table {...on} isLoading />);
    expect(screen.getByText("Loading…")).toBeInTheDocument();
    rerender(<Table {...on} isError />);
    expect(screen.getByText("Couldn't load this.")).toBeInTheDocument();
    rerender(<Table {...on} data={[]} />);
    expect(screen.getByText("No one yet.")).toBeInTheDocument();
  });

  it("opens a row on click, but lets links in it act on their own", async () => {
    const user = userEvent.setup();
    const on = handlers();
    render(<Table {...on} />);
    const [, asha] = screen.getAllByRole("row");
    await user.click(within(asha).getByRole("cell", { name: "Asha" }));
    expect(on.onRowClick).toHaveBeenCalledWith(PEOPLE[0]);
    on.onRowClick.mockClear();
    await user.click(within(asha).getByRole("link"));
    expect(on.onRowClick).not.toHaveBeenCalled();
  });

  it("lets a checkbox drawn as a span act on its own, the click on its tick included", async () => {
    const user = userEvent.setup();
    const on = handlers();
    const picked = vi.fn();
    const columns: DataTableColumn<Person>[] = [
      {
        id: "select",
        header: "",
        cell: ({ row }) => (
          <span
            role="checkbox"
            aria-checked="false"
            aria-label={`Pick ${row.original.name}`}
            tabIndex={0}
            onClick={() => picked(row.original.id)}
          >
            <svg data-testid={`tick-${row.original.id}`} />
          </span>
        ),
      },
      ...COLUMNS,
    ];
    render(<Table {...on} columns={columns} />);
    await user.click(screen.getByRole("checkbox", { name: "Pick Asha" }));
    await user.click(screen.getByTestId("tick-1"));
    expect(picked).toHaveBeenCalledTimes(2);
    expect(on.onRowClick).not.toHaveBeenCalled();
  });
});

// A whole list, loaded at once: the table sorts it itself.
type Item = { id: string; name: string; amount: number | null; on: string | null };
const ITEMS: Item[] = [
  { id: "a", name: "item 10", amount: 250, on: "2026-03-01" },
  { id: "b", name: "Item 2", amount: null, on: "2026-01-15" },
  { id: "c", name: "item 1", amount: 75, on: null },
  { id: "d", name: "", amount: 1200, on: "2025-12-31" },
];
const ITEM_COLUMNS: DataTableColumn<Item>[] = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "amount", header: "Amount" },
  {
    id: "on",
    header: "Date",
    accessorFn: (item) => item.on,
    cell: ({ row }) => row.original.on ?? "—",
  },
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    cell: () => <button type="button">Edit</button>,
  },
];

const byId = (item: Item) => item.id;
// The body's rows, by id (not the header or a footer).
const ids = () =>
  Array.from(document.querySelectorAll("tbody tr[data-row-id]")).map((row) =>
    row.getAttribute("data-row-id"),
  );

describe("DataTable with sortMode client", () => {
  const user = () => userEvent.setup();

  it("sorts text naturally and ignoring case, with empty values last either way", async () => {
    const u = user();
    render(
      <DataTable
        sortMode="client"
        columns={ITEM_COLUMNS}
        data={ITEMS}
        getRowId={byId}
        emptyMessage="None"
      />,
    );

    expect(ids()).toEqual(["a", "b", "c", "d"]);
    await u.click(screen.getByRole("button", { name: "Name" }));
    expect(ids()).toEqual(["c", "b", "a", "d"]);
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    await u.click(screen.getByRole("button", { name: "Name" }));
    expect(ids()).toEqual(["a", "b", "c", "d"]);
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
  });

  it("sorts numbers and dates by value, with empty values last either way", async () => {
    const u = user();
    render(
      <DataTable
        sortMode="client"
        columns={ITEM_COLUMNS}
        data={ITEMS}
        getRowId={byId}
        emptyMessage="None"
      />,
    );

    await u.click(screen.getByRole("button", { name: "Amount" }));
    expect(ids()).toEqual(["c", "a", "d", "b"]);
    await u.click(screen.getByRole("button", { name: "Amount" }));
    expect(ids()).toEqual(["d", "a", "c", "b"]);

    await u.click(screen.getByRole("button", { name: "Date" }));
    expect(ids()).toEqual(["d", "b", "a", "c"]);
    await u.click(screen.getByRole("button", { name: "Date" }));
    expect(ids()).toEqual(["a", "b", "d", "c"]);
  });

  it("goes back to the given order on a third click, and starts from defaultSorting", async () => {
    const u = user();
    render(
      <DataTable
        sortMode="client"
        columns={ITEM_COLUMNS}
        data={ITEMS}
        getRowId={byId}
        defaultSorting={[{ id: "amount", desc: true }]}
        emptyMessage="None"
      />,
    );

    expect(ids()).toEqual(["d", "a", "c", "b"]);
    await u.click(screen.getByRole("button", { name: "Amount" }));
    expect(ids()).toEqual(["a", "b", "c", "d"]);
  });

  it("follows the caller's sorting when it's given", async () => {
    const u = user();
    const onSortingChange = vi.fn();
    render(
      <DataTable
        sortMode="client"
        columns={ITEM_COLUMNS}
        data={ITEMS}
        getRowId={byId}
        sorting={[{ id: "name", desc: true }]}
        onSortingChange={onSortingChange}
        emptyMessage="None"
      />,
    );

    expect(ids()).toEqual(["a", "b", "c", "d"]);
    await u.click(screen.getByRole("button", { name: "Amount" }));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "amount", desc: false }]);
    expect(ids()).toEqual(["a", "b", "c", "d"]);
  });

  it("shows neither search nor paging when it isn't given them", () => {
    render(
      <DataTable
        sortMode="client"
        columns={ITEM_COLUMNS}
        data={ITEMS}
        getRowId={byId}
        emptyMessage="None"
      />,
    );

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Next" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Actions" })).not.toBeInTheDocument();
  });

  it("leaves the server's order alone in server mode", async () => {
    const u = user();
    const onSortingChange = vi.fn();
    render(
      <DataTable
        columns={ITEM_COLUMNS}
        data={ITEMS}
        getRowId={byId}
        sorting={[]}
        onSortingChange={onSortingChange}
        emptyMessage="None"
      />,
    );

    await u.click(screen.getByRole("button", { name: "Name" }));
    expect(onSortingChange).toHaveBeenCalledWith([{ id: "name", desc: false }]);
    expect(ids()).toEqual(["a", "b", "c", "d"]);
  });
});

describe("DataTable's footer", () => {
  it("shows its rows below the body, still last however the rows are sorted", async () => {
    const u = userEvent.setup();
    render(
      <DataTable
        sortMode="client"
        columns={ITEM_COLUMNS}
        data={ITEMS}
        getRowId={byId}
        emptyMessage="None"
        footer={
          <tr>
            <td>Total</td>
            <td>1525</td>
          </tr>
        }
        classNames={{ footer: "bg-muted" }}
      />,
    );
    const footer = screen.getByText("Total").closest("tfoot");

    expect(footer).toHaveClass("bg-muted");
    await u.click(screen.getByRole("button", { name: "Amount" }));
    expect(screen.getAllByRole("row").at(-1)).toHaveTextContent("Total1525");
    expect(ids()).toEqual(["c", "a", "d", "b"]);
  });

  it("isn't shown while loading, on an error or with no rows", () => {
    const footer = (
      <tr>
        <td>Total</td>
      </tr>
    );
    const { rerender } = render(
      <DataTable
        sortMode="client"
        columns={ITEM_COLUMNS}
        data={[]}
        emptyMessage="None"
        footer={footer}
      />,
    );
    expect(screen.queryByText("Total")).not.toBeInTheDocument();
    rerender(
      <DataTable
        sortMode="client"
        columns={ITEM_COLUMNS}
        data={ITEMS}
        isLoading
        emptyMessage="None"
        footer={footer}
      />,
    );
    expect(screen.queryByText("Total")).not.toBeInTheDocument();
  });
});

describe("DataTable's column alignment", () => {
  it("lines a column's header, sort button and cells up at the end with meta.align", () => {
    const columns: DataTableColumn<Item>[] = [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "amount", header: "Amount", meta: { align: "end" } },
    ];
    render(
      <DataTable
        sortMode="client"
        columns={columns}
        data={ITEMS}
        getRowId={byId}
        emptyMessage="None"
      />,
    );

    expect(screen.getByRole("columnheader", { name: "Amount" })).toHaveClass("text-right");
    expect(screen.getByRole("button", { name: "Amount" })).toHaveClass("ml-auto");
    expect(screen.getByRole("cell", { name: "250" })).toHaveClass("text-right");
    expect(screen.getByRole("columnheader", { name: "Name" })).not.toHaveClass("text-right");
  });
});
