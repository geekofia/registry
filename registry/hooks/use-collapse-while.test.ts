import { useState } from "react";
import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useCollapseWhile } from "./use-collapse-while";

const useBoth = (active: boolean, disabled = false) => {
  const [open, setOpen] = useState(true);
  useCollapseWhile(active, { open, setOpen, disabled });
  return { open, setOpen };
};

describe("useCollapseWhile", () => {
  it("collapses the target while active, and opens it again after", () => {
    const { result, rerender } = renderHook(({ active }) => useBoth(active), {
      initialProps: { active: false },
    });
    expect(result.current.open).toBe(true);

    rerender({ active: true });
    expect(result.current.open).toBe(false);

    rerender({ active: false });
    expect(result.current.open).toBe(true);
  });

  it("leaves a target that was already collapsed collapsed", () => {
    const { result, rerender } = renderHook(({ active }) => useBoth(active), {
      initialProps: { active: false },
    });
    act(() => result.current.setOpen(false));

    rerender({ active: true });
    rerender({ active: false });
    expect(result.current.open).toBe(false);
  });

  it("leaves the target alone while disabled", () => {
    const { result, rerender } = renderHook(({ active }) => useBoth(active, true), {
      initialProps: { active: false },
    });
    rerender({ active: true });
    expect(result.current.open).toBe(true);
  });
});
