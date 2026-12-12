import { DataTable, type DataTableColumn } from "@/components/data-table";

type Holiday = { id: string; name: string; on: string; days: number | null };

const HOLIDAYS: Holiday[] = [
  { id: "1", name: "Republic Day", on: "2026-01-26", days: 1 },
  { id: "2", name: "Holi", on: "2026-03-04", days: 1 },
  { id: "3", name: "Diwali break", on: "2026-11-08", days: 3 },
  { id: "4", name: "Founders' Day", on: "2026-07-14", days: null },
  { id: "5", name: "Christmas", on: "2026-12-25", days: 1 },
];

const COLUMNS: DataTableColumn<Holiday>[] = [
  { accessorKey: "name", header: "Holiday" },
  { accessorKey: "on", header: "Date" },
  { accessorKey: "days", header: "Days", cell: ({ row }) => row.original.days ?? "—" },
];

/** A whole list: the table sorts it itself. */
export default function DataTableClientDemo() {
  return (
    <DataTable
      sortMode="client"
      columns={COLUMNS}
      data={HOLIDAYS}
      getRowId={(holiday) => holiday.id}
      defaultSorting={[{ id: "on", desc: false }]}
      emptyMessage="No holidays yet."
    />
  );
}
