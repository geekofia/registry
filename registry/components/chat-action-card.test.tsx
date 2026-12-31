import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatActionCard, ChatActionRow, type ChatActionStatus } from "./chat-action-card";

const setup = (props: Partial<Parameters<typeof ChatActionCard>[0]> = {}) => {
  const onConfirm = vi.fn();
  const onDismiss = vi.fn();
  render(
    <ChatActionCard
      title="Apply leave"
      status="pending"
      confirmedLabel="Applied"
      busy={false}
      onConfirm={onConfirm}
      onDismiss={onDismiss}
      {...props}
    >
      <ChatActionRow label="Type">Casual</ChatActionRow>
    </ChatActionCard>,
  );
  return { onConfirm, onDismiss };
};

describe("ChatActionCard", () => {
  it("shows the title and rows, and both buttons while pending", async () => {
    const { onConfirm, onDismiss } = setup();
    expect(screen.getByText("Apply leave")).toBeInTheDocument();
    expect(screen.getByText("Type")).toBeInTheDocument();
    expect(screen.getByText("Casual")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Confirm" }));
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("uses confirmLabel for the main button", () => {
    setup({ confirmLabel: "Review in form" });
    expect(screen.getByRole("button", { name: "Review in form" })).toBeInTheDocument();
  });

  it("disables both buttons and shows the spinner while busy", () => {
    setup({ busy: true });
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeDisabled();
    expect(document.querySelector(".animate-spin")).toBeInTheDocument();
  });

  it("disables only Confirm when confirmDisabled", () => {
    setup({ confirmDisabled: true });
    expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Dismiss" })).toBeEnabled();
    expect(document.querySelector(".animate-spin")).not.toBeInTheDocument();
  });

  it("shows the confirmed label and outcome, with no buttons", () => {
    setup({ status: "confirmed", outcome: <a href="/leave">Open Leave</a> });
    expect(screen.getByText("Applied")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Leave" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows the failed badge when confirmed but failed", () => {
    setup({ status: "confirmed", failed: true, outcome: <i>never</i> });
    expect(screen.getByText("Not done")).toBeInTheDocument();
    expect(screen.queryByText("Applied")).not.toBeInTheDocument();
  });

  it.each([
    ["stale", "Out of date", "This changed since I suggested it. Ask me to check again."],
    ["expired", "Expired", "This card has expired. Ask again if you still want it."],
    ["dismissed", "Dismissed", "Dismissed. Nothing was sent."],
  ] as [ChatActionStatus, string, string][])(
    "%s shows its badge and note",
    (status, badge, note) => {
      setup({ status });
      expect(screen.getByText(badge)).toBeInTheDocument();
      expect(screen.getByText(note)).toBeInTheDocument();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    },
  );

  it("shows an error as an alert", () => {
    setup({ error: "Nope" });
    expect(screen.getByRole("alert")).toHaveTextContent("Nope");
  });

  it("merges partial labels with the English ones, including nested", () => {
    setup({
      status: "expired",
      labels: { confirm: "Ok", status: { expired: "Abgelaufen" } },
    });
    expect(screen.getByText("Abgelaufen")).toBeInTheDocument();
    expect(
      screen.getByText("This card has expired. Ask again if you still want it."),
    ).toBeInTheDocument();
  });

  it("uses a custom confirm and dismiss label while pending", () => {
    setup({ labels: { confirm: "Ok", dismiss: "No" } });
    expect(screen.getByRole("button", { name: "Ok" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "No" })).toBeInTheDocument();
  });
});
