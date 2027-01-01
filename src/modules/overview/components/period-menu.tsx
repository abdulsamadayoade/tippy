"use client";

import { useMenuState } from "@/hooks/use-menu-state";
import { cn } from "@/lib/cn";
import { CheckIcon } from "@/components/icons/check";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { Dropdown } from "@/components/ui/dropdown";
import { FluidHover } from "@/components/ui/fluid-hover";
import { PERIOD_LABELS, PERIOD_OPTIONS } from "../data";
import type { PeriodMenuProps, TipPeriod } from "../types";

export function PeriodMenu({ period, onPeriodChange }: PeriodMenuProps) {
  const { state, toggle, beginClose, containerRef, triggerRef } =
    useMenuState();

  function select(nextPeriod: TipPeriod) {
    beginClose();
    onPeriodChange(nextPeriod);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        className="relative flex cursor-pointer items-center gap-1 text-xs font-medium tracking-label text-white/55 uppercase transition-colors duration-150 hover:text-white/85 max-sm:after:absolute max-sm:after:-inset-x-2 max-sm:after:-inset-y-3.5"
        type="button"
        aria-label="Change tips period"
        aria-haspopup="menu"
        aria-expanded={state === "open"}
        data-cuelume-toggle="tick"
        onClick={toggle}>
        {PERIOD_LABELS[period]}
        <ChevronDownIcon className="size-4" aria-hidden="true" />
      </button>

      <Dropdown
        aria-label="Tips period"
        state={state}
        className="absolute top-full left-0 z-30 mt-1.5 min-w-40 rounded-2xl bg-menu-bg p-1 text-left normal-case shadow-menu max-sm:min-w-48 max-sm:p-1.5">
        <FluidHover className="rounded-xl" />
        {PERIOD_OPTIONS.map(({ value, label }) => {
          const selected = value === period;

          return (
            <button
              className={cn(
                "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-ui-sm leading-4.5 font-medium tracking-normal max-sm:min-h-11 max-sm:gap-3 max-sm:text-[15px] max-sm:leading-5 max-sm:[&>svg]:size-5",
                selected ? "text-main-heading" : "text-body-text",
              )}
              key={value}
              role="menuitemradio"
              type="button"
              aria-checked={selected}
              data-fluid-hover=""
              data-cuelume-toggle="tick"
              onClick={() => select(value)}>
              {label}
              {selected && <CheckIcon className="size-4" aria-hidden="true" />}
            </button>
          );
        })}
      </Dropdown>
    </div>
  );
}
