import { useState } from "react";
import { FormStepPanel, FormSteps } from "@/components/form-steps";
import { useFormSteps } from "@/hooks/use-form-steps";

const BOX = "border-input h-9 rounded-xl border bg-transparent px-3 text-sm outline-none";
const BUTTON = "rounded-lg border px-3 py-1.5 text-sm font-medium disabled:opacity-50";

// A form that checks as you type: each step says whether it's ready.
export default function FormStepsDemo() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [radius, setRadius] = useState("200");
  const [saved, setSaved] = useState<string | null>(null);
  const steps = useFormSteps({
    editing: false,
    steps: [
      { id: "basics", title: "Basics", ready: name.trim() !== "" },
      { id: "address", title: "Address", ready: city.trim() !== "" },
      { id: "checkIns", title: "Check-ins", ready: Number(radius) >= 25 },
    ],
  });

  const field = (label: string, value: string, set: (value: string) => void) => (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <input className={BOX} value={value} onChange={(event) => set(event.target.value)} />
    </label>
  );

  return (
    <form
      className="flex max-w-md flex-col gap-5"
      onSubmit={steps.submit((event) => {
        event.preventDefault();
        setSaved(`${name} in ${city}, ${radius} m`);
      })}
    >
      <FormSteps steps={steps} />
      <FormStepPanel steps={steps} id="basics">
        {field("Name", name, setName)}
      </FormStepPanel>
      <FormStepPanel steps={steps} id="address">
        {field("City", city, setCity)}
      </FormStepPanel>
      <FormStepPanel steps={steps} id="checkIns">
        {field("Radius (m)", radius, setRadius)}
      </FormStepPanel>
      <div className="flex justify-between gap-2">
        <button type="button" className={BUTTON} disabled={steps.isFirst} onClick={steps.back}>
          Back
        </button>
        {steps.canSave ? (
          <button type="submit" className={BUTTON} disabled={!steps.allReady}>
            Save
          </button>
        ) : (
          <button
            type="button"
            className={BUTTON}
            disabled={steps.current.ready === false}
            onClick={() => void steps.next()}
          >
            Next
          </button>
        )}
      </div>
      {saved && <p className="text-muted-foreground text-sm">Saved: {saved}</p>}
    </form>
  );
}
