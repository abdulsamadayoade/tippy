import { cn } from "@/lib/cn";
import { LockIcon } from "../icons/lock";
import { MonnifyLogo } from "./monnify-logo";

export function Secured({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "mt-2.5 flex items-center justify-center gap-1 text-xs text-muted-text",
        className,
      )}>
      <LockIcon className="size-4" aria-hidden="true" />
      <span>Payments secured by</span>
      <MonnifyLogo className="h-3 w-auto text-main-heading" />
    </p>
  );
}
