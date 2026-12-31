import { useEffect, useRef } from "react";

/**
 * Collapses something (an app's nav sidebar) while `active`, and opens it
 * again when that ends, only if this collapsed it. `disabled` (a phone,
 * say) leaves it alone.
 */
export function useCollapseWhile(
  active: boolean,
  target: { open: boolean; setOpen: (open: boolean) => void; disabled?: boolean },
): void {
  const { open, setOpen, disabled } = target;
  const wasOpen = useRef(open);
  const collapsedByUs = useRef(false);

  useEffect(() => {
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (disabled) return;
    if (active) {
      if (wasOpen.current) {
        collapsedByUs.current = true;
        setOpen(false);
      }
    } else if (collapsedByUs.current) {
      collapsedByUs.current = false;
      setOpen(true);
    }
  }, [active, disabled, setOpen]);
}
