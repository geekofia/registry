import type { ReactNode } from "react";
import { Popover } from "@base-ui/react/popover";
import { InfoIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

export type FieldInfoLabels = {
  /** The button's name, from the field's label: "About Radius". */
  trigger: (about: string) => string;
};

const ENGLISH: FieldInfoLabels = { trigger: (about) => `About ${about}` };

/**
 * An ⓘ beside a field's label, for an explanation that would otherwise sit
 * under the field. It opens on hover (after `delay` ms) or on a click or a
 * tap, so it works on phones, where tooltips don't; Escape or a click
 * outside closes it. Focus alone doesn't open it, so tabbing through a form
 * stays quiet.
 *
 * Screen readers get the text whether it's open or not: it's also rendered,
 * visually hidden, with the `id` given. Point the field's
 * `aria-describedby` at that id.
 */
export function FieldInfo({
  id,
  about,
  children,
  delay = 300,
  labels = ENGLISH,
  className,
  classNames = {},
}: {
  /** The hidden description's id, for the field's aria-describedby. */
  id: string;
  /** What it's about, usually the field's label text. */
  about: string;
  children: ReactNode;
  delay?: number;
  labels?: FieldInfoLabels;
  className?: string;
  classNames?: { popup?: string };
}) {
  return (
    <>
      <Popover.Root>
        <Popover.Trigger
          openOnHover
          delay={delay}
          closeDelay={100}
          aria-label={labels.trigger(about)}
          className={twMerge(
            // The icon is small; the after: box gives a finger something to hit.
            "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 data-popup-open:text-foreground relative inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full align-middle outline-none after:absolute after:-inset-2 focus-visible:ring-[3px] [&_svg]:size-3.5",
            className,
          )}
        >
          <InfoIcon aria-hidden />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="top" sideOffset={6} collisionPadding={8} className="z-50">
            <Popover.Popup
              className={twMerge(
                "bg-popover text-popover-foreground max-w-xs rounded-lg border px-3 py-2 text-sm font-normal shadow-md outline-none",
                classNames.popup,
              )}
            >
              {children}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      <span id={id} className="sr-only">
        {children}
      </span>
    </>
  );
}
