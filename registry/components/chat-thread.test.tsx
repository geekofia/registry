import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  ChatAnswer,
  ChatLiveSteps,
  ChatProblem,
  ChatQuestion,
  ChatSteps,
  ChatThread,
  ChatWorking,
} from "./chat-thread";

const icon = (name: string | null) => <i data-testid="icon">{name}</i>;

describe("ChatSteps", () => {
  const steps = [
    { label: "Read leave", ok: true, icon: "calendar", detail: "3 rows" },
    { label: "Read pay", ok: true, icon: null, detail: null },
  ];

  it("shows nothing without steps", () => {
    const { container } = render(<ChatSteps steps={[]} renderIcon={icon} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("folds the steps and opens them on click", async () => {
    render(<ChatSteps steps={steps} renderIcon={icon} />);
    const trigger = screen.getByRole("button", { name: "Looked at 2 things" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Read leave")).toBeInTheDocument();
    expect(screen.getByText("3 rows")).toBeInTheDocument();
  });

  it("uses the singular for one step and custom labels", () => {
    const { rerender } = render(<ChatSteps steps={steps.slice(0, 1)} renderIcon={icon} />);
    expect(screen.getByRole("button", { name: "Looked at 1 thing" })).toBeInTheDocument();
    rerender(
      <ChatSteps steps={steps} renderIcon={icon} labels={{ lookedAt: (count) => `Vu ${count}` }} />,
    );
    expect(screen.getByRole("button", { name: "Vu 2" })).toBeInTheDocument();
  });

  it("marks the trigger red when a step failed", () => {
    render(
      <ChatSteps
        steps={[...steps, { label: "Bad", ok: false, icon: null, detail: null }]}
        renderIcon={icon}
      />,
    );
    const trigger = screen.getByRole("button");
    expect(trigger.querySelector("[data-status=error]")).not.toBeNull();
  });
});

describe("ChatLiveSteps", () => {
  it("shows running, done and error steps, open", () => {
    render(
      <ChatLiveSteps
        renderIcon={icon}
        steps={[
          { id: "1", label: "Running one", status: "running", icon: null, detail: null },
          { id: "2", label: "Done one", status: "done", icon: "x", detail: "ok" },
          { id: "3", label: "Failed one", status: "error", icon: null, detail: null },
        ]}
      />,
    );
    const status = (text: string) => screen.getByText(text).closest("[data-slot=trace-line]");
    expect(status("Running one")).toHaveAttribute("data-status", "running");
    expect(status("Done one")).not.toHaveAttribute("data-status");
    expect(status("Failed one")).toHaveAttribute("data-status", "error");
    expect(screen.getByText("ok")).toBeInTheDocument();
  });

  it("shows nothing without steps", () => {
    const { container } = render(<ChatLiveSteps steps={[]} renderIcon={icon} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("ChatQuestion and ChatAnswer", () => {
  it("keeps the question's line breaks", () => {
    render(<ChatQuestion>{"one\ntwo"}</ChatQuestion>);
    const question = screen.getByText(/one/);
    expect(question.className).toContain("whitespace-pre-wrap");
    expect(question.textContent).toBe("one\ntwo");
  });

  it("renders the answer's bold text", () => {
    render(<ChatAnswer text="You have **5** days" />);
    expect(screen.getByText("5").tagName).toBe("STRONG");
  });
});

describe("ChatWorking", () => {
  it("says Working… by default and takes a label", () => {
    const { rerender } = render(<ChatWorking />);
    expect(screen.getByText("Working…")).toBeInTheDocument();
    rerender(<ChatWorking label="Patience" />);
    expect(screen.getByText("Patience")).toBeInTheDocument();
  });
});

describe("ChatProblem", () => {
  it("calls the action, and respects disabled", async () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <ChatProblem message="Went wrong" action={{ label: "Retry", onClick }} />,
    );
    expect(screen.getByText("Went wrong")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <ChatProblem message="Went wrong" action={{ label: "Retry", onClick, disabled: true }} />,
    );
    expect(screen.getByRole("button", { name: "Retry" })).toBeDisabled();
  });

  it("has no icon as a notice, and no button without an action", () => {
    const { container, rerender } = render(<ChatProblem message="Long" tone="notice" />);
    expect(container.querySelector("svg")).toBeNull();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(<ChatProblem message="Err" />);
    expect(container.querySelector("svg")).not.toBeNull();
  });
});

describe("ChatThread", () => {
  afterEach(() => {
    // @ts-expect-error removing the stub
    delete Element.prototype.scrollIntoView;
  });

  it("is a polite live region and scrolls to the end when scrollKey changes", () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const { rerender, container } = render(
      <ChatThread scrollKey={1}>
        <p>Hello</p>
      </ChatThread>,
    );
    expect(container.querySelector("[aria-live=polite]")).toHaveTextContent("Hello");
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll).toHaveBeenCalledWith({ block: "end" });
    rerender(
      <ChatThread scrollKey={1}>
        <p>Hello</p>
      </ChatThread>,
    );
    expect(scroll).toHaveBeenCalledTimes(1);
    rerender(
      <ChatThread scrollKey={2}>
        <p>Hello</p>
      </ChatThread>,
    );
    expect(scroll).toHaveBeenCalledTimes(2);
  });
});
