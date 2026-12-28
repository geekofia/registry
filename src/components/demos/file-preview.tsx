import { useState } from "react";
import { FilePreview } from "@/components/file-preview";

// A picture drawn inline, so the demo needs no file of its own.
const PICTURE = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" rx="16" fill="#0f766e"/><circle cx="96" cy="86" r="34" fill="#99f6e4"/><path d="M40 170l70-60 50 40 40-30 80 50z" fill="#14b8a6"/></svg>`,
)}`;

export default function FilePreviewDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FilePreview
          key={`ok-${run}`}
          kind="image"
          src={PICTURE}
          title="A picture"
          className="h-56"
        />
        <FilePreview
          key={`broken-${run}`}
          kind="image"
          src="/registry/does-not-exist.png"
          title="A missing picture"
          className="h-56"
          failed={
            <>
              <p>The file didn't load.</p>
              <a href="#" className="rounded-lg border px-3 py-1.5 font-medium">
                Download it
              </a>
            </>
          }
        />
      </div>
      <button
        type="button"
        onClick={() => setRun((count) => count + 1)}
        className="self-start rounded-lg border px-3 py-1.5 text-sm font-medium"
      >
        Load again
      </button>
    </div>
  );
}
