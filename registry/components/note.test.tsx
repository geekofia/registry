import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Note } from "./note";

describe("Note", () => {
  it("is a note, info by default, with an optional title", () => {
    render(<Note title="Before you start">A change applies from today.</Note>);
    const note = screen.getByRole("note");
    expect(note).toHaveAttribute("data-tone", "info");
    expect(note).toHaveTextContent("Before you start");
    expect(note).toHaveTextContent("A change applies from today.");
  });

  it("has a warning tone, and takes a list of several notes", () => {
    render(
      <Note tone="warning">
        <ul>
          <li>It can't be undone.</li>
          <li>Payslips already sent keep the old figures.</li>
        </ul>
      </Note>,
    );
    expect(screen.getByRole("note")).toHaveAttribute("data-tone", "warning");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("lets className win", () => {
    render(<Note className="p-6">x</Note>);
    expect(screen.getByRole("note")).toHaveClass("p-6");
    expect(screen.getByRole("note")).not.toHaveClass("p-3");
  });
});
