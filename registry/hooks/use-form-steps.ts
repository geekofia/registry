import { useState } from "react";

export type FormStep<Id extends string = string> = {
  id: Id;
  title: string;
  /** The form fields on this step, to find the step holding an error. */
  fields?: readonly string[];
  /** Checks this step before Next; react-hook-form: () => form.trigger(fields). */
  validate?: () => boolean | Promise<boolean>;
  /**
   * For a form that checks as you type instead: false keeps
   * Next disabled on this step, and Save disabled anywhere.
   */
  ready?: boolean;
};

/**
 * A form in steps, for a long add or edit dialog.
 *
 * - Adding: Next checks the current step first; Back keeps what was typed;
 *   steps already reached can be opened again; saving waits for the last step.
 * - Editing: every step opens at any time, and Save works from any of them.
 *
 * It holds no form state: each step brings its own check (`validate`, run on
 * Next, or `ready`, for a form that checks as you type), so it works with
 * react-hook-form or plain state. Keep every step's fields mounted (see
 * FormStepPanel in @geekofia/form-steps), so nothing is lost moving between
 * them. The footer is yours: Back, Next (steps.next) and Save (when
 * steps.canSave).
 *
 *   const steps = useFormSteps({ steps: [...], editing });
 *   <form onSubmit={steps.submit(form.handleSubmit(save, (errors) =>
 *     steps.showFirstError(Object.keys(errors))))}>
 */
export function useFormSteps<Id extends string>({
  steps,
  editing,
}: {
  steps: readonly FormStep<Id>[];
  editing: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [reached, setReached] = useState(0);

  const isLast = index === steps.length - 1;

  const moveTo = (next: number) => {
    setIndex(next);
    setReached((current) => Math.max(current, next));
  };

  const next = async () => {
    if (isLast || steps[index].ready === false) return;
    const ok = (await steps[index].validate?.()) ?? true;
    if (ok) moveTo(index + 1);
  };

  const canOpen = (target: number) => editing || target <= reached;

  const goTo = async (id: Id) => {
    const target = steps.findIndex((step) => step.id === id);
    if (target < 0 || target === index || !canOpen(target)) return;
    // Going forward while adding still passes the current step's check.
    if (!editing && target > index) {
      const ok = steps[index].ready !== false && ((await steps[index].validate?.()) ?? true);
      if (!ok) return;
    }
    moveTo(target);
  };

  const stepsWithErrors = (fieldNames: readonly string[]) =>
    steps
      .filter((step) =>
        step.fields?.some((field) =>
          fieldNames.some((name) => name === field || name.startsWith(`${field}.`)),
        ),
      )
      .map((step) => step.id);

  return {
    steps,
    editing,
    index,
    /** The furthest step reached so far (every step counts when editing). */
    reached: editing ? steps.length - 1 : reached,
    current: steps[index],
    isFirst: index === 0,
    isLast,
    /** Save is offered: always when editing, on the last step when adding. */
    canSave: editing || isLast,
    /** No step says it isn't ready (see FormStep.ready). */
    allReady: steps.every((step) => step.ready !== false),
    /** Steps not ready, among those reached other than the current one: marked in the row. */
    notReadyIds: steps
      .filter((step, at) => step.ready === false && at !== index && (editing || at <= reached))
      .map((step) => step.id),
    canOpen,
    next,
    back: () => index > 0 && moveTo(index - 1),
    goTo,
    /** Back to the first step, nothing reached (a new form). */
    reset: () => {
      setIndex(0);
      setReached(0);
    },
    stepsWithErrors,
    /** Opens the first step holding one of these fields' errors. */
    showFirstError: (fieldNames: readonly string[]) => {
      const target = steps.findIndex((step) => stepsWithErrors(fieldNames).includes(step.id));
      if (target >= 0 && target !== index) moveTo(target);
    },
    /**
     * Wraps the form's submit handler so a submit before the last step
     * (while adding) moves on instead of saving. Save isn't shown before then,
     * so this is a guard; with no submit button, Enter in a field does nothing.
     */
    submit:
      (handler: (event: React.FormEvent<HTMLFormElement>) => unknown) =>
      (event: React.FormEvent<HTMLFormElement>) => {
        if (!editing && !isLast) {
          event.preventDefault();
          void next();
          return;
        }
        return handler(event);
      },
  };
}

export type FormSteps<Id extends string = string> = ReturnType<typeof useFormSteps<Id>>;
