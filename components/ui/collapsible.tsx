"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface CollapsibleProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
}

export function Collapsible({
  trigger,
  children,
  defaultOpen = false,
  className,
  triggerClassName,
  contentClassName,
}: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={cn("", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn("w-full text-left", triggerClassName)}
        aria-expanded={open}
      >
        {trigger}
      </button>
      {open && <div className={cn("", contentClassName)}>{children}</div>}
    </div>
  );
}
