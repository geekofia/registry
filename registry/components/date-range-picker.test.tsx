import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DateRangePicker } from "./date-range-picker";

describe("DateRangePicker", () => {
  it("says when nothing is picked, and shows a range in the browser's own words", () => {
    const { rerender } = render(<DateRangePicker value={{}} onChange={() => {}} locale="en-GB" />);
    expect(screen.getByRole("button", { name: "Any time" })).toBeInTheDocument();

    rerender(
      <DateRangePicker
        value={{ from: "2026-06-10", to: "2026-06-15" }}
        onChange={() => {}}
        locale="en-GB"
      />,
    );
    expect(screen.getByRole("button", { name: /10.*15 Jun 2026/ })).toBeInTheDocument();

    rerender(<DateRangePicker value={{ from: "2026-06-10" }} onChange={() => {}} locale="en-GB" />);
    expect(screen.getByRole("button", { name: "From 10 Jun 2026" })).toBeInTheDocument();
  });

  it("picks a start, then an end, as plain days", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(
      <DateRangePicker value={{}} onChange={onChange} defaultMonth="2026-06-01" locale="en-GB" />,
    );

    await user.click(screen.getByRole("button", { name: "Any time" }));
    await user.click(await screen.findByRole("button", { name: /June 10/ }));
    expect(onChange).toHaveBeenLastCalledWith({ from: "2026-06-10" });

    rerender(
      <DateRangePicker
        value={{ from: "2026-06-10" }}
        onChange={onChange}
        defaultMonth="2026-06-01"
        locale="en-GB"
      />,
    );
    await user.click(screen.getByRole("button", { name: /June 15/ }));
    expect(onChange).toHaveBeenLastCalledWith({ from: "2026-06-10", to: "2026-06-15" });
  });

  it("clears", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<DateRangePicker value={{ from: "2026-06-10" }} onChange={onChange} locale="en-GB" />);

    await user.click(screen.getByRole("button", { name: "From 10 Jun 2026" }));
    await user.click(await screen.findByRole("button", { name: "Clear" }));

    expect(onChange).toHaveBeenLastCalledWith({});
  });
});
