import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChoiceCard, ChoiceCardGroup } from "./choice-card";

const plans = (props: Partial<Parameters<typeof ChoiceCardGroup>[0]> = {}) =>
  render(
    <ChoiceCardGroup aria-label="Plan" defaultValue="team" {...props}>
      <ChoiceCard value="solo" title="Solo" description="One person." />
      <ChoiceCard
        value="team"
        title="Team"
        description="Up to ten people."
        badge={<span>Recommended</span>}
      />
    </ChoiceCardGroup>,
  );

describe("ChoiceCard", () => {
  it("picks a card by clicking anywhere on it, named by its title and description", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    plans({ onValueChange: change });

    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Team.*Recommended/ })).toBeChecked();

    await user.click(screen.getByText("One person."));

    expect(screen.getByRole("radio", { name: /Solo/ })).toBeChecked();
    expect(change).toHaveBeenCalledWith("solo", expect.anything());
  });

  it("can't be changed while the group is disabled", async () => {
    const user = userEvent.setup();
    plans({ disabled: true });

    await user.click(screen.getByText("Solo"));

    expect(screen.getByRole("radio", { name: /Team/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Solo/ })).toHaveAttribute("aria-disabled", "true");
  });
});
