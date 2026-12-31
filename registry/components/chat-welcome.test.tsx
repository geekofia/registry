import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatWelcome } from "./chat-welcome";

describe("ChatWelcome", () => {
  it("renders greeting and title inside the heading, with the description", () => {
    render(<ChatWelcome greeting="Hi Asha" title="How can I help?" description="Ask me things." />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Hi AshaHow can I help?");
    expect(screen.getByText("Ask me things.")).toBeInTheDocument();
  });

  it("omits greeting, description and chips when not given", () => {
    const { container } = render(<ChatWelcome title="Hello" />);
    expect(screen.getByRole("heading")).toHaveTextContent("Hello");
    expect(container.querySelector("p")).toBeNull();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(container.querySelectorAll("h2 > span")).toHaveLength(1);
  });

  it("shows the default sparkles icon, or a custom one", () => {
    const { container, rerender } = render(<ChatWelcome title="T" />);
    expect(container.querySelector("svg.text-primary")).not.toBeNull();
    rerender(<ChatWelcome title="T" icon={<i data-testid="mine" />} />);
    expect(screen.getByTestId("mine")).toBeInTheDocument();
    expect(container.querySelector("svg.text-primary")).toBeNull();
  });

  it("calls onPick with the chip label", async () => {
    const onPick = vi.fn();
    render(
      <ChatWelcome
        title="T"
        onPick={onPick}
        suggestions={[
          { key: "a", label: "My leave", icon: <i data-testid="ic" /> },
          { key: "b", label: "Holidays" },
        ]}
      />,
    );
    expect(screen.getByTestId("ic")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Holidays" }));
    expect(onPick).toHaveBeenCalledWith("Holidays");
  });
});
