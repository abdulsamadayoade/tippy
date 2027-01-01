import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function MoreIcon({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn(className)}
      {...props}>
      <circle cx="9" cy="9" r="1.25" fill="currentColor" />
      <circle cx="3.25" cy="9" r="1.25" fill="currentColor" />
      <circle cx="14.75" cy="9" r="1.25" fill="currentColor" />
    </svg>
  );
}
