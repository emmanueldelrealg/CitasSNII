"use client";
import { cn } from "@/lib/utils";
import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
          variant === "primary" &&
            "bg-[#c8401a] text-white hover:bg-[#a8330e] focus-visible:ring-[#c8401a]",
          variant === "secondary" &&
            "bg-[#0d1117] text-white hover:bg-[#1e2730] focus-visible:ring-[#0d1117]",
          variant === "ghost" &&
            "bg-transparent text-[#0d1117] hover:bg-[#e8e2d8] focus-visible:ring-[#d8d0c4]",
          variant === "outline" &&
            "border border-[#d8d0c4] text-[#0d1117] bg-transparent hover:bg-[#f4efe6] focus-visible:ring-[#d8d0c4]",
          variant === "danger" &&
            "bg-[#8b2252] text-white hover:bg-[#5a1035] focus-visible:ring-[#8b2252]",
          size === "sm" && "text-xs px-3 py-1.5",
          size === "md" && "text-sm px-4 py-2",
          size === "lg" && "text-base px-6 py-3",
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
