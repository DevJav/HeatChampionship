"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, type ButtonVariantProps } from "./Button";

type MenuProps = {
  /** Trigger content: icon + label */
  label: React.ReactNode;
  variant?: ButtonVariantProps["variant"];
  /** Menu items: buttons or links (use variant "ghost"); a link closes the menu */
  children: React.ReactNode;
  className?: string;
};

const GAP = 6;
const MARGIN = 12;

/**
 * Button that opens a small dropdown of actions. The panel is portalled to
 * <body> so clipped or overflow-hidden parents (the race hero) don't cut it.
 */
export function Menu({ label, variant = "inverse", children, className }: MenuProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  // Under the trigger, nudged left to stay on screen on phones
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const anchor = trigger.current?.getBoundingClientRect();
      const width = panel.current?.offsetWidth ?? 0;
      if (!anchor) return;
      const left = Math.max(MARGIN, Math.min(anchor.left, window.innerWidth - width - MARGIN));
      setPosition({ top: anchor.bottom + GAP, left });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  // Close on a click outside or Esc
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!trigger.current?.contains(target) && !panel.current?.contains(target)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <Button
        ref={trigger}
        variant={variant}
        size="sm"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => {
          setPosition(null);
          setOpen(!open);
        }}
        className={cn("px-3", className)}
      >
        {label}
        <ChevronDown className={cn("transition-transform", open && "rotate-180")} />
      </Button>
      {open &&
        createPortal(
          <div
            ref={panel}
            id={id}
            style={position ?? { top: 0, left: 0, visibility: "hidden" }}
            className="fixed z-50 min-w-56 max-w-[calc(100vw-2*12px)] text-fg drop-shadow-[var(--overlay-shadow)]"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            <div className="surface-panel clip-chamfer flex flex-col items-stretch py-1.5 [&>*]:justify-start">{children}</div>
          </div>,
          document.body,
        )}
    </>
  );
}
