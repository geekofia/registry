import { useState, type ReactNode } from "react";
import { FileIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { LogoLoader } from "@/components/logo-loader";

export type FilePreviewKind = "pdf" | "image";

export type FilePreviewStatus = "loading" | "loaded" | "failed";

export type FilePreviewClassNames = {
  /** The PDF's frame or the image. */
  file?: string;
  /** The message when an image doesn't load. */
  failed?: string;
};

/**
 * A PDF or an image shown in place, in a frame of a fixed height, with a loader in it until the
 * file has loaded. The frame keeps its size before the file arrives (an image is otherwise 0 px
 * tall until it loads, so a dialog shrinks to its header), and an image that doesn't load says
 * so. Another `src` starts loading again.
 *
 * A PDF's frame has no error event: its loader goes when the frame loads, whatever it shows.
 */
export function FilePreview({
  kind,
  src,
  title,
  logo = <FileIcon className="text-muted-foreground" />,
  loader,
  loadingLabel = "Loading the file",
  failed = "The file didn't load.",
  onStatusChange,
  className,
  classNames = {},
}: {
  kind: FilePreviewKind;
  src: string;
  /** The frame's title or the image's alt text: the file's name, say. */
  title: string;
  /** Drawn in the logo loader while the file loads; a file icon by default. */
  logo?: ReactNode;
  /** In place of the logo loader. */
  loader?: ReactNode;
  /** The loader's label, for screen readers too. */
  loadingLabel?: string;
  /** Shown when an image doesn't load: a sentence, or a sentence and a download button. */
  failed?: ReactNode;
  onStatusChange?: (status: FilePreviewStatus) => void;
  /** The frame; 60% of the window's height unless it says otherwise. */
  className?: string;
  classNames?: FilePreviewClassNames;
}) {
  // Keyed by `src`, so another file starts loading again.
  const [state, setState] = useState<{ src: string; status: FilePreviewStatus }>({
    src,
    status: "loading",
  });
  const status = state.src === src ? state.status : "loading";
  const settle = (next: FilePreviewStatus) => {
    setState({ src, status: next });
    onStatusChange?.(next);
  };
  const hidden = status === "loading" && "invisible";

  return (
    <div
      data-status={status}
      className={twMerge(
        "bg-muted/30 relative h-[60vh] w-full overflow-hidden rounded-md border",
        className,
      )}
    >
      {status === "loading" && (
        <div className="absolute inset-0">
          {loader ?? <LogoLoader logo={logo} size="sm" label={loadingLabel} />}
        </div>
      )}
      {status === "failed" ? (
        <div
          role="alert"
          className={twMerge(
            "text-muted-foreground absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-sm",
            classNames.failed,
          )}
        >
          {failed}
        </div>
      ) : kind === "pdf" ? (
        <iframe
          key={src}
          src={src}
          title={title}
          className={twMerge("size-full", hidden, classNames.file)}
          onLoad={() => settle("loaded")}
        />
      ) : (
        <img
          key={src}
          src={src}
          alt={title}
          className={twMerge("size-full object-contain", hidden, classNames.file)}
          onLoad={() => settle("loaded")}
          onError={() => settle("failed")}
        />
      )}
    </div>
  );
}
