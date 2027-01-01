import { useEffect, useRef } from "react";

/**
 * Collapses something (an app's nav sidebar) while `active`, and opens it
 * again when that ends, only if this collapsed it. It acts only when
 * `active` changes, so the person can still open it by hand meanwhile;
 * once they do, it's theirs and stays as they leave it. `disabled` (a
 * phone, say) leaves it alone.
 */
export function useCollapseWhile(
  active: boolean,
  target: { open: boolean; setOpen: (open: boolean) => void; disabled?: boolean },
): void {
  const { open, setOpen, disabled } = target;
  const wasOpen = useRef(open);
  const collapsedByUs = useRef(false);
  // The latest setter, without acting again when it changes: shadcn's
  // sidebar makes a new one each time it opens or closes.
  const setOpenRef = useRef(setOpen);

  useEffect(() => {
    setOpenRef.current = setOpen;
  }, [setOpen]);

  useEffect(() => {
    wasOpen.current = open;
    // Opened by hand while active: the person's now, not ours to reopen.
    if (open && active) collapsedByUs.current = false;
  }, [open, active]);

  useEffect(() => {
    if (disabled) return;
    if (active) {
      if (wasOpen.current) {
        collapsedByUs.current = true;
        setOpenRef.current(false);
      }
    } else if (collapsedByUs.current) {
      collapsedByUs.current = false;
      setOpenRef.current(true);
    }
  }, [active, disabled]);
}
