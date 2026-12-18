import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useFormSteps } from "@/hooks/use-form-steps";
import { FormStepPanel, FormSteps, type FormStepsLabels } from "./form-steps";

const Stepped = ({
  errors = [],
  editing = false,
  labels,
}: {
  errors?: string[];
  editing?: boolean;
  labels?: FormStepsLabels;
}) => {
  const steps = useFormSteps({
    editing,
    steps: [
      { id: "one", title: "Basics", fields: ["name"] },
      { id: "two", title: "Address", fields: ["city"] },
      { id: "three", title: "Check-ins", fields: ["radius"] },
    ],
  });
  return (
    <>
      <FormSteps steps={steps} errorIds={steps.stepsWithErrors(errors)} labels={labels} />
      <FormStepPanel steps={steps} id="one">
        <input aria-label="Name" />
      </FormStepPanel>
      <FormStepPanel steps={steps} id="two">
        <input aria-label="City" />
      </FormStepPanel>
      <FormStepPanel steps={steps} id="three">
        <input aria-label="Radius" />
      </FormStepPanel>
      <button type="button" onClick={() => void steps.next()}>
        Next
      </button>
    </>
  );
};

const current = () => screen.getByRole("button", { current: "step" });

describe("FormSteps", () => {
  it("marks the current step, shows only its panel, and announces where it is", async () => {
    const user = userEvent.setup();
    render(<Stepped />);
    expect(screen.getByRole("navigation", { name: "Steps" })).toBeInTheDocument();
    expect(current()).toHaveTextContent("Basics");
    expect(screen.getByRole("group", { name: "Basics" })).toBeVisible();
    expect(screen.queryByRole("group", { name: "Address" })).not.toBeInTheDocument();
    expect(screen.getByText("Step 1 of 3: Basics")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Name"), "Head office");
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(current()).toHaveTextContent("Address");
    expect(screen.getByText("Step 2 of 3: Address")).toBeInTheDocument();
    // The first step's panel kept what was typed.
    expect(screen.getByLabelText("Name")).toHaveValue("Head office");
  });

  it("opens only steps reached while adding, and any step when editing", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Stepped />);
    expect(screen.getByRole("button", { name: /Check-ins/ })).toBeDisabled();
    unmount();

    render(<Stepped editing />);
    await user.click(screen.getByRole("button", { name: /Check-ins/ }));
    expect(current()).toHaveTextContent("Check-ins");
  });

  it("marks a step holding an error", () => {
    render(<Stepped errors={["city"]} />);
    expect(
      screen.getByRole("button", { name: /Address/ }).querySelector(".text-destructive"),
    ).not.toBeNull();
  });

  it("takes its words from labels", () => {
    render(
      <Stepped
        labels={{ nav: "चरण", stepOf: (n, total, title) => `चरण ${n}/${total}: ${title}` }}
      />,
    );
    expect(screen.getByRole("navigation", { name: "चरण" })).toBeInTheDocument();
    expect(screen.getByText("चरण 1/3: Basics")).toBeInTheDocument();
  });
});
