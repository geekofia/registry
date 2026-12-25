import { createContext, useContext, useState, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { BookOpenIcon, XIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

const AsideContext = createContext<(() => void) | null>(null);

/**
 * A page with a side column of explainers (how it works, how to open a
 * file…). On a wide page area, 88rem and up, the column sits beside the page;
 * narrower (a 13-inch laptop with a sidebar open) it's hidden so the page's
 * tables get the room, and `PageAsideTrigger` opens the same content in a
 * sheet from the right. It's the page area that's measured, with a container
 * query, not the window: opening or closing a sidebar switches it too.
 */
export function PageWithAside({
  aside,
  label,
  closeLabel = "Close",
  children,
  className,
}: {
  aside: ReactNode;
  /** Names the sheet for screen readers, e.g. "How backups work". */
  label: string;
  closeLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <AsideContext.Provider value={() => setOpen(true)}>
      <div className={twMerge("@container/page", className)}>
        <div className="grid items-start gap-6 @min-[88rem]/page:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex min-w-0 flex-col gap-6">{children}</div>
          <aside className="sticky top-4 hidden flex-col gap-4 @min-[88rem]/page:flex">
            {aside}
          </aside>
        </div>
      </div>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/30 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup className="bg-background text-foreground fixed inset-y-0 right-0 z-50 flex w-full flex-col gap-4 overflow-y-auto border-l p-4 pt-12 shadow-lg transition-transform duration-200 outline-none data-ending-style:translate-x-full data-starting-style:translate-x-full sm:max-w-md">
            <Dialog.Title className="sr-only">{label}</Dialog.Title>
            <Dialog.Close
              aria-label={closeLabel}
              className="text-muted-foreground hover:bg-muted focus-visible:ring-ring/50 absolute top-3 right-3 inline-flex size-8 items-center justify-center rounded-lg outline-none focus-visible:ring-[3px]"
            >
              <XIcon className="size-4" aria-hidden />
            </Dialog.Close>
            {aside}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </AsideContext.Provider>
  );
}

/**
 * The button that opens the side column in a sheet, shown only while the
 * column is hidden. Put it with the page's actions. Nothing outside a
 * `PageWithAside`.
 */
export function PageAsideTrigger({
  children = "How it works",
  icon = <BookOpenIcon className="size-4" aria-hidden />,
  className,
}: {
  children?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  const open = useContext(AsideContext);
  if (!open) return null;
  return (
    <button
      type="button"
      onClick={open}
      className={twMerge(
        "hover:bg-muted focus-visible:ring-ring/50 inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium outline-none focus-visible:ring-[3px] @min-[88rem]/page:hidden",
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}
