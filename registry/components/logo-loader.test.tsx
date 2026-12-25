import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { LogoLoader } from "./logo-loader";

const logo = <img src="/logo.svg" alt="" data-testid="logo" />;

afterEach(() => vi.useRealTimers());

describe("LogoLoader", () => {
  it("is a status named by its label, drawing nothing for the first 300 ms", () => {
    vi.useFakeTimers();
    render(<LogoLoader logo={logo} />);

    const status = screen.getByRole("status", { name: "Loading…" });
    expect(status).toHaveAttribute("data-shown", "false");
    expect(screen.queryByTestId("logo")).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(300));
    expect(status).toHaveAttribute("data-shown", "true");
    expect(screen.getByTestId("logo")).toBeInTheDocument();
    expect(status).toHaveTextContent("Loading…");
  });

  it("shows at once with no delay, and takes its own label", () => {
    render(<LogoLoader logo={logo} delay={0} label="Wird geladen…" />);
    expect(screen.getByRole("status", { name: "Wird geladen…" })).toHaveTextContent(
      "Wird geladen…",
    );
    expect(screen.getByTestId("logo")).toBeInTheDocument();
  });

  it("spins its ring only when motion is welcome, and fades it otherwise; the logo always breathes", () => {
    const { container } = render(<LogoLoader logo={logo} delay={0} />);
    expect(container.querySelector("svg")).toHaveClass(
      "motion-safe:animate-spin",
      "motion-reduce:animate-pulse",
    );
    expect(screen.getByTestId("logo").parentElement).toHaveClass("animate-pulse");
  });

  it("keeps a hidden label for screen readers", () => {
    render(<LogoLoader logo={logo} delay={0} hideLabel />);
    expect(screen.getByText("Loading…")).toHaveClass("sr-only");
  });

  it("stops its timer when it goes before showing", () => {
    vi.useFakeTimers();
    const { unmount } = render(<LogoLoader logo={logo} />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("fills the screen when asked, and lets className win", () => {
    render(<LogoLoader logo={logo} delay={0} fullScreen className="bg-black" />);
    const status = screen.getByRole("status");
    expect(status).toHaveClass("fixed", "inset-0", "bg-black");
    expect(status).not.toHaveClass("bg-background");
  });
});
