import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FieldInfo } from "./field-info";

const field = (props: Partial<Parameters<typeof FieldInfo>[0]> = {}) => (
  <div>
    <label htmlFor="radius">Radius</label>
    <FieldInfo id="radius-info" about="Radius" delay={0} {...props}>
      How far from the point a check-in still counts.
    </FieldInfo>
    <input id="radius" aria-describedby="radius-info" />
  </div>
);

describe("FieldInfo", () => {
  it("describes the field even while closed", () => {
    render(field());
    expect(screen.getByRole("textbox", { name: "Radius" })).toHaveAccessibleDescription(
      "How far from the point a check-in still counts.",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens on a click or tap, and closes on Escape and outside", async () => {
    const user = userEvent.setup();
    render(field());
    await user.click(screen.getByRole("button", { name: "About Radius" }));
    expect(await screen.findByRole("dialog")).toHaveTextContent("How far from the point");

    await user.keyboard("{Escape}");
    await expect.poll(() => screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "About Radius" }));
    await screen.findByRole("dialog");
    await user.click(document.body);
    await expect.poll(() => screen.queryByRole("dialog")).toBeNull();
  });

  it("opens on hover", async () => {
    const user = userEvent.setup();
    render(field());
    await user.hover(screen.getByRole("button", { name: "About Radius" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("isn't opened by focus alone", async () => {
    const user = userEvent.setup();
    render(field());
    await user.tab();
    expect(screen.getByRole("button", { name: "About Radius" })).toHaveFocus();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("takes its words from labels", () => {
    render(field({ labels: { trigger: (about) => `${about} के बारे में` } }));
    expect(screen.getByRole("button", { name: "Radius के बारे में" })).toBeInTheDocument();
  });
});
