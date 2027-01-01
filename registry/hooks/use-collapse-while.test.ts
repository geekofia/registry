import { useCallback, useState } from "react";
import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useCollapseWhile } from "./use-collapse-while";

const useBoth = (active: boolean, disabled = false) => {
  const [open, setOpen] = useState(true);
  useCollapseWhile(active, { open, setOpen, disabled });
  return { open, setOpen };
};

// Like shadcn's sidebar: its setOpen is a new function whenever open changes.
const useSidebarLike = (active: boolean) => {
  const [open, set] = useState(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const setOpen = useCallback((next: boolean) => set(next), [open]);
  useCollapseWhile(active, { open, setOpen });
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

  it("lets the target be opened by hand while active, even when its setter changes", () => {
    const { result, rerender } = renderHook(({ active }) => useSidebarLike(active), {
      initialProps: { active: false },
    });
    rerender({ active: true });
    expect(result.current.open).toBe(false);

    act(() => result.current.setOpen(true));
    expect(result.current.open).toBe(true);
    rerender({ active: true });
    expect(result.current.open).toBe(true);
  });

  it("leaves the target as the person set it, once they've opened it by hand", () => {
    const { result, rerender } = renderHook(({ active }) => useSidebarLike(active), {
      initialProps: { active: false },
    });
    rerender({ active: true });
    act(() => result.current.setOpen(true));
    act(() => result.current.setOpen(false));

    rerender({ active: false });
    expect(result.current.open).toBe(false);
  });
});
