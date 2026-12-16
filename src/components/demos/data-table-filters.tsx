import { useState } from "react";
import { DataTableFilterChips, DataTableFilters } from "@/components/data-table-filters";
import { useTableFilters } from "@/hooks/use-table-filters";
import type { FilterField } from "@/lib/table-filters";

const MANAGERS = ["Asha Rao", "Ravi Kumar", "Meera Iyer", "Kavya Nair"].map((label) => ({
  value: label.toLowerCase().replace(/\W+/g, "-"),
  label,
}));

const FIELDS: FilterField[] = [
  {
    key: "department",
    label: "Department",
    kind: "many",
    searchable: true,
    options: ["Sales", "Design", "Finance", "Engineering", "Support", "People"].map((label) => ({
      value: label.toLowerCase(),
      label,
    })),
  },
  {
    key: "status",
    label: "Status",
    kind: "one",
    options: [
      { value: "active", label: "Active" },
      { value: "on_leave", label: "On leave" },
      { value: "left", label: "Left" },
    ],
  },
  { key: "joined", label: "Joined", kind: "dateRange" },
  { key: "salary", label: "Salary", kind: "numberRange", prefix: "₹" },
  {
    key: "manager",
    label: "Manager",
    kind: "search",
    search: async (query) =>
      MANAGERS.filter((each) => each.label.toLowerCase().includes(query.toLowerCase())),
    options: MANAGERS,
  },
];

/** The drawer and its chips, kept in an address (here, in memory) by useTableFilters. */
export default function DataTableFiltersDemo() {
  const [params, setParams] = useState(new URLSearchParams("status=active"));
  const [exported, setExported] = useState(0);
  const filters = useTableFilters(
    [params, (update) => setParams((previous) => update(previous))],
    FIELDS,
  );

  return (
    <div className="flex flex-col gap-3">
      <DataTableFilters
        fields={FIELDS}
        values={filters.values}
        onApply={filters.apply}
        onExport={() => setExported((count) => count + 1)}
      />
      <DataTableFilterChips
        active={filters.active}
        onRemove={filters.clear}
        onClearAll={() => filters.clear()}
      />
      <code className="bg-muted overflow-x-auto rounded-lg px-3 py-2 text-xs">
        ?{params.toString()}
        {exported > 0 && ` · exported ${exported} time${exported === 1 ? "" : "s"}`}
      </code>
    </div>
  );
}
