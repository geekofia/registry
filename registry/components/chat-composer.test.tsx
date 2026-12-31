import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatComposer } from "./chat-composer";

describe("ChatComposer", () => {
  it("sends the trimmed text on Enter and clears the box", async () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} />);
    const box = screen.getByRole("textbox", { name: "Your question" });
    await userEvent.type(box, "  hello  {Enter}");
    expect(onSend).toHaveBeenCalledWith("hello");
    expect(box).toHaveValue("");
  });

  it("does not send on Shift+Enter", async () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} />);
    const box = screen.getByRole("textbox");
    await userEvent.type(box, "a{Shift>}{Enter}{/Shift}b");
    expect(onSend).not.toHaveBeenCalled();
    expect(box).toHaveValue("a\nb");
  });

  it("sends with the Send button, disabled while empty", async () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} />);
    const send = screen.getByRole("button", { name: "Send" });
    expect(send).toBeDisabled();
    await userEvent.type(screen.getByRole("textbox"), "hi");
    await userEvent.click(send);
    expect(onSend).toHaveBeenCalledWith("hi");
  });

  it("shows the disabled reason as the placeholder and cannot send", () => {
    render(<ChatComposer onSend={vi.fn()} disabledReason="Wait for the answer" />);
    const box = screen.getByRole("textbox");
    expect(box).toBeDisabled();
    expect(box).toHaveAttribute("placeholder", "Wait for the answer");
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("uses the default placeholder and stops at maxLength", () => {
    render(<ChatComposer onSend={vi.fn()} maxLength={10} />);
    const box = screen.getByRole("textbox");
    expect(box).toHaveAttribute("placeholder", "Ask a question");
    expect(box).toHaveAttribute("maxlength", "10");
  });

  it("defaults maxLength to 4000", () => {
    render(<ChatComposer onSend={vi.fn()} />);
    expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "4000");
  });

  it("shows Stop instead of Send when onStop is given", async () => {
    const onStop = vi.fn();
    render(<ChatComposer onSend={vi.fn()} onStop={onStop} />);
    expect(screen.queryByRole("button", { name: "Send" })).not.toBeInTheDocument();
    const stop = screen.getByRole("button", { name: "Stop" });
    expect(stop).toHaveAttribute("type", "button");
    await userEvent.click(stop);
    expect(onStop).toHaveBeenCalledOnce();
  });

  it("takes labels", () => {
    render(
      <ChatComposer
        onSend={vi.fn()}
        labels={{ label: "Frage", placeholder: "Fragen", send: "Senden" }}
      />,
    );
    expect(screen.getByRole("textbox", { name: "Frage" })).toHaveAttribute("placeholder", "Fragen");
    expect(screen.getByRole("button", { name: "Senden" })).toBeInTheDocument();
  });
});
