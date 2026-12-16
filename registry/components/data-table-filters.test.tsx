import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { FilterField } from "@/lib/table-filters";
import { DataTableFilterChips, DataTableFilters } from "./data-table-filters";

const fields: FilterField[] = [
  {
    key: "department",
    label: "Department",
    kind: "many",
    searchable: true,
    options: [
      { value: "d1", label: "Sales" },
      { value: "d2", label: "Design" },
      { value: "d3", label: "Finance" },
    ],
  },
  {
    key: "trial",
    label: "Trial",
    kind: "one",
    options: [
      { value: "on", label: "On trial" },
      { value: "ended", label: "Ended" },
    ],
  },
  { key: "joined", label: "Joined", kind: "dateRange" },
];

describe("DataTableFilters", () => {
  it("says how many are on, and applies what's picked, all at once", async () => {
    const onApply = vi.fn();
    const user = userEvent.setup();
    render(<DataTableFilters fields={fields} values={{ department: ["d1"] }} onApply={onApply} />);

    await user.click(screen.getByRole("button", { name: "Filters (1 on)" }));
    const drawer = await screen.findByRole("dialog", { name: "Filters" });
    expect(within(drawer).getByRole("checkbox", { name: "Sales" })).toBeChecked();

    await user.click(within(drawer).getByRole("checkbox", { name: "Design" }));
    await user.click(within(drawer).getByRole("radio", { name: "Ended" }));
    expect(onApply).not.toHaveBeenCalled();
    await user.click(within(drawer).getByRole("button", { name: "Apply" }));

    expect(onApply).toHaveBeenCalledWith({ department: ["d1", "d2"], trial: "ended" });
  });

  it("drops what was picked when closed without applying", async () => {
    const onApply = vi.fn();
    const user = userEvent.setup();
    render(<DataTableFilters fields={fields} values={{}} onApply={onApply} />);

    await user.click(screen.getByRole("button", { name: "Filters" }));
    let drawer = await screen.findByRole("dialog", { name: "Filters" });
    await user.click(within(drawer).getByRole("checkbox", { name: "Finance" }));
    await user.click(within(drawer).getByRole("button", { name: "Close" }));

    await user.click(screen.getByRole("button", { name: "Filters" }));
    drawer = await screen.findByRole("dialog", { name: "Filters" });
    expect(within(drawer).getByRole("checkbox", { name: "Finance" })).not.toBeChecked();
    expect(onApply).not.toHaveBeenCalled();
  });

  it("resets them all", async () => {
    const onApply = vi.fn();
    const user = userEvent.setup();
    render(<DataTableFilters fields={fields} values={{ trial: "on" }} onApply={onApply} />);

    await user.click(screen.getByRole("button", { name: "Filters (1 on)" }));
    await user.click(await screen.findByRole("button", { name: "Reset" }));

    expect(onApply).toHaveBeenCalledWith({});
  });

  it("searches a long list", async () => {
    const user = userEvent.setup();
    render(<DataTableFilters fields={fields} values={{}} onApply={() => {}} />);

    await user.click(screen.getByRole("button", { name: "Filters" }));
    const drawer = await screen.findByRole("dialog", { name: "Filters" });
    await user.type(within(drawer).getByRole("searchbox", { name: "Search Department" }), "fin");

    expect(within(drawer).getByRole("checkbox", { name: "Finance" })).toBeInTheDocument();
    expect(within(drawer).queryByRole("checkbox", { name: "Sales" })).not.toBeInTheDocument();
  });

  it("exports, once at a time", async () => {
    const onExport = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <DataTableFilters fields={fields} values={{}} onApply={() => {}} onExport={onExport} />,
    );

    await user.click(screen.getByRole("button", { name: "Export" }));
    expect(onExport).toHaveBeenCalledOnce();

    rerender(
      <DataTableFilters
        fields={fields}
        values={{}}
        onApply={() => {}}
        onExport={onExport}
        exporting
      />,
    );
    expect(screen.getByRole("button", { name: "Exporting…" })).toBeDisabled();
  });
});

describe("DataTableFilterChips", () => {
  it("shows each filter that's on, removable, and clears them all", async () => {
    const onRemove = vi.fn();
    const onClearAll = vi.fn();
    const user = userEvent.setup();
    render(
      <DataTableFilterChips
        active={[
          { key: "department", label: "Department", values: ["Sales", "Design"] },
          { key: "joined", label: "Joined", values: [], range: { from: "2026-01-01" } },
        ]}
        onRemove={onRemove}
        onClearAll={onClearAll}
        locale="en-GB"
      />,
    );

    expect(screen.getByText("Department: Sales, Design")).toBeInTheDocument();
    expect(screen.getByText("Joined: From 1 Jan 2026")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove the Department filter" }));
    expect(onRemove).toHaveBeenCalledWith("department");
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onClearAll).toHaveBeenCalledOnce();
  });

  it("shows nothing while none is on", () => {
    const { container } = render(
      <DataTableFilterChips active={[]} onRemove={() => {}} onClearAll={() => {}} />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
