import { FileArchiveIcon, LockIcon } from "lucide-react";
import { HowItWorksCard } from "@/components/how-it-works-card";
import { PageAsideTrigger, PageWithAside } from "@/components/page-aside";

const ROWS = ["25 Dec 2026, 08:56", "18 Dec 2026, 02:00", "11 Dec 2026, 02:00"];

// Drag the box's corner: below 88rem the column hides and the button appears.
export default function PageAsideDemo() {
  return (
    <div className="w-full resize-x overflow-auto rounded-xl border p-4">
      <PageWithAside
        label="How exports work"
        aside={
          <HowItWorksCard
            icon={<FileArchiveIcon />}
            badge={<LockIcon />}
            title="How exports work"
            points={[
              "One CSV for each kind of record, plus the files.",
              "Encrypted with your passphrase.",
            ]}
          />
        }
      >
        <div className="flex items-center justify-between gap-2 border-b pb-2">
          <span className="text-sm font-medium">Exports (3)</span>
          <div className="flex gap-2">
            <PageAsideTrigger />
            <button
              type="button"
              className="bg-primary text-primary-foreground h-9 rounded-lg px-3 text-sm font-medium"
            >
              Export now
            </button>
          </div>
        </div>
        <ul className="divide-y text-sm">
          {ROWS.map((row) => (
            <li key={row} className="py-2">
              {row}
            </li>
          ))}
        </ul>
      </PageWithAside>
    </div>
  );
}
