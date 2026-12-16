import { useState } from "react";
import { DateRangePicker, type DayRange } from "@/components/date-range-picker";

export default function DateRangePickerDemo() {
  const [range, setRange] = useState<DayRange>({});

  return (
    <div className="flex max-w-xs flex-col gap-3">
      <DateRangePicker value={range} onChange={setRange} />
      <code className="text-xs">{JSON.stringify(range)}</code>
    </div>
  );
}
