import { FieldInfo } from "@/components/field-info";

export default function FieldInfoDemo() {
  return (
    <div className="flex max-w-xs flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <label htmlFor="demo-minimum" className="text-sm font-medium">
          Counts from (minutes)
        </label>
        <FieldInfo id="demo-minimum-info" about="Counts from (minutes)">
          Beyond the shift's hours. Less than this isn't overtime; above it, all the extra time is.
        </FieldInfo>
      </div>
      <input
        id="demo-minimum"
        defaultValue="30"
        aria-describedby="demo-minimum-info"
        className="border-input h-9 rounded-lg border bg-transparent px-3 text-sm"
      />
    </div>
  );
}
