import { describe, expect, it } from "vitest";
import { activeFilters, readFilters, writeFilters, type FilterField } from "./table-filters";

const fields: FilterField[] = [
  {
    key: "department",
    label: "Department",
    kind: "many",
    options: [
      { value: "d1", label: "Sales" },
      { value: "d2", label: "Design" },
    ],
  },
  {
    key: "internal",
    label: "Show",
    kind: "one",
    options: [
      { value: "customers", label: "Customers" },
      { value: "internal", label: "Internal" },
    ],
    // An older address's values still work.
    aliases: { "0": "customers", "1": "internal" },
  },
  { key: "joined", label: "Joined", kind: "dateRange" },
];

describe("readFilters", () => {
  it("reads lists, single values and date ranges from the address", () => {
    const params = new URLSearchParams(
      "department=d1,d2&internal=internal&joinedFrom=2026-01-01&joinedTo=2026-06-30&search=x",
    );

    expect(readFilters(fields, params)).toEqual({
      department: ["d1", "d2"],
      internal: "internal",
      joined: { from: "2026-01-01", to: "2026-06-30" },
    });
  });

  it("ignores what it doesn't know: other values, bad dates, empty lists", () => {
    const params = new URLSearchParams(
      "department=d1,zz,&internal=maybe&joinedFrom=Jan 1&joinedTo=2026-02-30",
    );

    expect(readFilters(fields, params)).toEqual({ department: ["d1"] });
  });

  it("takes any value while a list's options are still loading", () => {
    const loading: FilterField[] = [
      { key: "department", label: "Department", kind: "many", options: [] },
    ];

    expect(readFilters(loading, new URLSearchParams("department=d9"))).toEqual({
      department: ["d9"],
    });
  });

  it("reads an older address through a field's aliases", () => {
    expect(readFilters(fields, new URLSearchParams("internal=1"))).toEqual({
      internal: "internal",
    });
  });

  it("takes a range with only a start, or only an end", () => {
    expect(readFilters(fields, new URLSearchParams("joinedFrom=2026-01-01"))).toEqual({
      joined: { from: "2026-01-01" },
    });
  });
});

describe("writeFilters", () => {
  it("writes every field, clears what's empty, keeps the rest, and drops the cursor", () => {
    const params = new URLSearchParams("search=x&after=c9&department=d2&joinedFrom=2025-01-01");

    const next = writeFilters(fields, params, {
      department: ["d1", "d2"],
      internal: "customers",
      joined: { to: "2026-06-30" },
    });

    expect(next.toString()).toBe(
      "search=x&department=d1%2Cd2&internal=customers&joinedTo=2026-06-30",
    );
    expect(params.toString()).toBe("search=x&after=c9&department=d2&joinedFrom=2025-01-01");
  });

  it("removes them all for none", () => {
    const params = new URLSearchParams(
      "department=d1&internal=internal&joinedFrom=2026-01-01&before=c1&sort=name",
    );

    expect(writeFilters(fields, params, {}).toString()).toBe("sort=name");
  });
});

describe("activeFilters", () => {
  it("lists the filters that are on, with their labels, for the chips", () => {
    expect(
      activeFilters(fields, {
        department: ["d1", "d2"],
        internal: "internal",
        joined: { from: "2026-01-01" },
      }),
    ).toEqual([
      { key: "department", label: "Department", values: ["Sales", "Design"] },
      { key: "internal", label: "Show", values: ["Internal"] },
      { key: "joined", label: "Joined", values: [], range: { from: "2026-01-01" } },
    ]);
    expect(activeFilters(fields, { department: [] })).toEqual([]);
  });
});

describe("number ranges and searched lists", () => {
  const more: FilterField[] = [
    { key: "amount", label: "Amount", kind: "numberRange", prefix: "₹" },
    {
      key: "employee",
      label: "Employee",
      kind: "search",
      search: async () => [],
      // Labels for the values in hand, so the chips can name them.
      options: [{ value: "e1", label: "Asha Rao" }],
    },
  ];

  it("reads and writes a number range, leaving out what isn't a number", () => {
    expect(readFilters(more, new URLSearchParams("amountFrom=5000&amountTo=lots"))).toEqual({
      amount: { from: "5000" },
    });
    expect(readFilters(more, new URLSearchParams("amountFrom=-3&amountTo=10000.50"))).toEqual({
      amount: { to: "10000.50" },
    });
    expect(
      writeFilters(more, new URLSearchParams(), { amount: { from: "5000", to: "x" } }).toString(),
    ).toBe("amountFrom=5000");
  });

  it("keeps a searched list's values whatever its options, since they're only the ones in hand", () => {
    expect(readFilters(more, new URLSearchParams("employee=e1,e9"))).toEqual({
      employee: ["e1", "e9"],
    });
    expect(writeFilters(more, new URLSearchParams(), { employee: ["e1", "e9"] }).toString()).toBe(
      "employee=e1%2Ce9",
    );
  });

  it("labels them for the chips, a searched value by its option when there is one", () => {
    expect(activeFilters(more, { amount: { from: "5000" }, employee: ["e1", "e9"] })).toEqual([
      { key: "amount", label: "Amount", values: [], numberRange: { from: "5000" }, prefix: "₹" },
      { key: "employee", label: "Employee", values: ["Asha Rao", "e9"] },
    ]);
  });
});
