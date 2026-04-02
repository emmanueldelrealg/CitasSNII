"use client";
import { cn } from "@/lib/utils";
import type { CiteType } from "@/types";

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "outline" | "type-a" | "type-b" | "type-c";
}

export function Badge({ children, className, variant = "default" }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold font-mono",
        variant === "default" && "bg-[#e8e2d8] text-[#0d1117]",
        variant === "outline" && "border border-[#d8d0c4] text-[#7a7265]",
        variant === "type-a" && "bg-[#edf6f1] text-[#1a6b3c] border border-[#1a6b3c]/20",
        variant === "type-b" && "bg-[#eef3fb] text-[#1a508a] border border-[#1a508a]/20",
        variant === "type-c" && "bg-[#faedf4] text-[#8b2252] border border-[#8b2252]/20",
        className
      )}
    >
      {children}
    </span>
  );
}

export function TypeBadge({ type }: { type: CiteType }) {
  const map = {
    a: { label: "Tipo A", variant: "type-a" as const },
    b: { label: "Tipo B", variant: "type-b" as const },
    c: { label: "Tipo C", variant: "type-c" as const },
  };
  const { label, variant } = map[type];
  return <Badge variant={variant}>{label}</Badge>;
}
