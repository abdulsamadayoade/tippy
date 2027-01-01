"use client";

import { useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SwitchProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "onChange" | "type" | "role" | "aria-checked"
> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  labelClassName?: string;
};

export function Switch({
  checked,
  onCheckedChange,
  label,
  description,
  className,
  labelClassName,
  disabled,
  ...props
}: SwitchProps) {
  const hasText = Boolean(label || description);
  // prevent the travel keyframes so the "off" animation doesn't play on mount.
  const [interacted, setInteracted] = useState(false);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-cuelume-toggle=""
      disabled={disabled}
      onClick={() => {
        setInteracted(true);
        onCheckedChange(!checked);
      }}
      className={cn(
        "relative flex cursor-pointer items-center gap-3 bg-transparent p-0 text-left disabled:cursor-not-allowed disabled:opacity-60 max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:-inset-y-2.5",
        hasText && "w-full justify-between",
        className,
      )}
      {...props}>
      {hasText && (
        <span
          className={cn(
            "flex flex-col text-sm font-medium text-main-heading",
            labelClassName,
          )}>
          {label && <span>{label}</span>}
          {description && (
            <small className="mt-px text-xs font-normal text-muted-text">
              {description}
            </small>
          )}
        </span>
      )}

      <span
        className={cn(
          "relative h-6 w-12 shrink-0 rounded-full",
          checked ? "bg-primary" : "bg-[#8c8c8c] dark:bg-line",
        )}
        aria-hidden="true">
        <span
          className={cn(
            "absolute top-1 left-1 h-4 w-6 rounded-full bg-white shadow-[0_1px_2px_rgba(41,41,41,0.25)] will-change-[translate] motion-reduce:animate-none",
            checked ? "translate-x-4" : "translate-x-0",
            interacted &&
              (checked ? "animate-switch-on" : "animate-switch-off"),
          )}
        />
      </span>
    </button>
  );
}
