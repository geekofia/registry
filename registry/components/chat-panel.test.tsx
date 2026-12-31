import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatPanel, ChatPanelFooter, ChatPanelHeader, chatButtonClass } from "./chat-panel";

describe("ChatPanel", () => {
  it("is a complementary region named by its label, and grows when expanded", () => {
    const { rerender } = render(
      <ChatPanel label="AI assistant" header={<h2>Head</h2>}>
        <p>Body</p>
      </ChatPanel>,
    );
    const panel = screen.getByRole("complementary", { name: "AI assistant" });
    expect(panel).toHaveTextContent("HeadBody");
    expect(panel.className).toContain("w-105");

    rerender(
      <ChatPanel label="AI assistant" expanded header={<h2>Head</h2>}>
        <p>Body</p>
      </ChatPanel>,
    );
    expect(screen.getByRole("complementary").className).toContain("w-[min(64rem");
  });

  it("renders the watermark first, behind the rest", () => {
    render(
      <ChatPanel label="Chat" header={<h2>Head</h2>} watermark={<i data-testid="mark" />}>
        <p>Body</p>
      </ChatPanel>,
    );
    expect(screen.getByRole("complementary").firstElementChild).toBe(screen.getByTestId("mark"));
  });

  it("is a plain column, not a region, in the plain variant", () => {
    render(
      <ChatPanel variant="plain" label="Chat" header={<h2>Head</h2>} className="extra">
        <p>Body</p>
      </ChatPanel>,
    );
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    expect(screen.getByText("Body").parentElement?.className).toContain("extra");
  });
});

describe("ChatPanelHeader", () => {
  it("calls its handlers, and Expand switches to Shrink", async () => {
    const user = userEvent.setup();
    const onNewChat = vi.fn();
    const onClose = vi.fn();
    const onExpandedChange = vi.fn();
    const { rerender } = render(
      <ChatPanelHeader
        start={<span>History</span>}
        title="Title"
        onNewChat={onNewChat}
        onClose={onClose}
        onExpandedChange={onExpandedChange}
      />,
    );
    expect(screen.getByText("History")).toBeInTheDocument();
    expect(screen.getByText("Title")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "New chat" }));
    await user.click(screen.getByRole("button", { name: "Expand" }));
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onNewChat).toHaveBeenCalledTimes(1);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(<ChatPanelHeader title="Title" expanded onExpandedChange={onExpandedChange} />);
    await user.click(screen.getByRole("button", { name: "Shrink" }));
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
  });

  it("shows Expand only when onExpandedChange is given", () => {
    render(<ChatPanelHeader title="Title" onClose={() => {}} />);
    expect(screen.queryByRole("button", { name: "Expand" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Shrink" })).not.toBeInTheDocument();
  });

  it("takes labels over the English defaults", () => {
    render(
      <ChatPanelHeader
        title="Titel"
        onExpandedChange={() => {}}
        labels={{ newChat: "Neuer Chat", close: "Schließen" }}
      />,
    );
    expect(screen.getByRole("button", { name: "Neuer Chat" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Expand" })).toBeInTheDocument();
  });
});

describe("ChatPanelFooter", () => {
  it("is a muted line", () => {
    render(<ChatPanelFooter>Check before you confirm.</ChatPanelFooter>);
    expect(screen.getByText("Check before you confirm.")).toHaveClass("text-muted-foreground");
  });
});

describe("chatButtonClass", () => {
  it("builds the variant and size, the later class winning", () => {
    expect(chatButtonClass({ variant: "ghost", size: "icon-sm" })).toContain("size-8");
    expect(chatButtonClass({})).toContain("bg-primary");
  });
});
