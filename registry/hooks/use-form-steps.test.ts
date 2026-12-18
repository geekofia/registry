import { describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useFormSteps, type FormStep } from "./use-form-steps";

type Id = "one" | "two" | "three";

const stepsWith = (valid: Partial<Record<Id, boolean>> = {}): FormStep<Id>[] =>
  (["one", "two", "three"] as const).map((id) => ({
    id,
    title: id,
    fields: { one: ["name"], two: ["address", "options"], three: ["radius"] }[id],
    validate: () => valid[id] ?? true,
  }));

const formEvent = () =>
  ({ preventDefault: vi.fn() }) as unknown as React.FormEvent<HTMLFormElement>;

describe("useFormSteps", () => {
  it("moves on only when the step checks out, and back keeps the place", async () => {
    let valid = false;
    const steps = stepsWith();
    steps[0].validate = () => valid;
    const { result } = renderHook(() => useFormSteps({ steps, editing: false }));

    await act(() => result.current.next());
    expect(result.current.current.id).toBe("one");

    valid = true;
    await act(() => result.current.next());
    expect(result.current.current.id).toBe("two");
    expect(result.current.canSave).toBe(false);

    act(() => void result.current.back());
    expect(result.current.current.id).toBe("one");
    expect(result.current.reached).toBe(1);
  });

  it("while adding, opens only steps reached, and saves only from the last", async () => {
    const { result } = renderHook(() => useFormSteps({ steps: stepsWith(), editing: false }));
    expect(result.current.canOpen(2)).toBe(false);

    await act(() => result.current.goTo("three"));
    expect(result.current.current.id).toBe("one");

    await act(() => result.current.next());
    await act(() => result.current.next());
    expect(result.current.isLast).toBe(true);
    expect(result.current.canSave).toBe(true);

    await act(() => result.current.goTo("one"));
    await act(() => result.current.goTo("three"));
    expect(result.current.current.id).toBe("three");

    act(() => result.current.reset());
    expect(result.current.current.id).toBe("one");
    expect(result.current.canOpen(1)).toBe(false);
  });

  it("going forward to a reached step still checks the current one", async () => {
    let valid = true;
    const steps = stepsWith();
    steps[0].validate = () => valid;
    const { result } = renderHook(() => useFormSteps({ steps, editing: false }));
    await act(() => result.current.next());
    await act(() => result.current.goTo("one"));

    valid = false;
    await act(() => result.current.goTo("two"));
    expect(result.current.current.id).toBe("one");
  });

  it("when editing, opens any step and saves from any", async () => {
    const { result } = renderHook(() =>
      useFormSteps({ steps: stepsWith({ one: false }), editing: true }),
    );
    expect(result.current.canSave).toBe(true);

    await act(() => result.current.goTo("three"));
    expect(result.current.current.id).toBe("three");
  });

  it("finds the steps holding errors, nested fields included, and opens the first", () => {
    const { result } = renderHook(() => useFormSteps({ steps: stepsWith(), editing: true }));
    expect(result.current.stepsWithErrors(["radius", "options.2.label"])).toEqual(["two", "three"]);

    act(() => result.current.showFirstError(["radius", "options.2.label"]));
    expect(result.current.current.id).toBe("two");
  });

  it("turns a submit before the last step into Next while adding", async () => {
    const handler = vi.fn();
    const { result } = renderHook(() => useFormSteps({ steps: stepsWith(), editing: false }));

    const event = formEvent();
    await act(async () => {
      result.current.submit(handler)(event);
    });
    expect(handler).not.toHaveBeenCalled();
    expect(event.preventDefault).toHaveBeenCalled();
    expect(result.current.current.id).toBe("two");

    await act(() => result.current.next());
    result.current.submit(handler)(formEvent());
    expect(handler).toHaveBeenCalled();
  });

  it("holds Next and Save for a step that says it isn't ready, and marks it once left", async () => {
    const steps = stepsWith();
    steps[1].ready = false;
    const { result, rerender } = renderHook(({ editing }) => useFormSteps({ steps, editing }), {
      initialProps: { editing: false },
    });
    expect(result.current.allReady).toBe(false);
    expect(result.current.notReadyIds).toEqual([]);

    await act(() => result.current.next());
    expect(result.current.current.id).toBe("two");
    await act(() => result.current.next());
    expect(result.current.current.id).toBe("two");

    rerender({ editing: true });
    await act(() => result.current.goTo("three"));
    expect(result.current.notReadyIds).toEqual(["two"]);
  });
});
