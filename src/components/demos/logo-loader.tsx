import { useState } from "react";
import { LogoLoader } from "@/components/logo-loader";

// A mark drawn inline, as an app's own logo would be.
const Mark = () => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <rect width="32" height="32" rx="8" className="fill-primary" />
    <circle cx="11" cy="13" r="3" className="fill-primary-foreground" />
    <circle cx="21" cy="13" r="3" className="fill-primary-foreground" />
    <path
      d="M9 21c2 2.5 4.3 3.5 7 3.5s5-1 7-3.5"
      strokeWidth="2.5"
      strokeLinecap="round"
      className="stroke-primary-foreground"
    />
  </svg>
);

export default function LogoLoaderDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="grid grid-cols-3 gap-4">
        {(["sm", "md", "lg"] as const).map((size) => (
          <div key={`${size}-${run}`} className="flex h-44 rounded-xl border">
            <LogoLoader logo={<Mark />} size={size} />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setRun((count) => count + 1)}
        className="self-start rounded-lg border px-3 py-1.5 text-sm font-medium"
      >
        Load again (it waits 300 ms)
      </button>
    </div>
  );
}
