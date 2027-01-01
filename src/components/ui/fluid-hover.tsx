// This was inspired by https://www.fluidfunctionalism.com/docs/fluid-hover

"use client";

import { cn } from "@/lib/cn";

function attachFluidHover(highlight: HTMLSpanElement) {
  const list = highlight.parentElement;
  if (!list) return;

  let activeRow: HTMLElement | null = null;
  let placedAt = "";

  function place(row: HTMLElement, glide: boolean) {
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = row;
    const position = [offsetLeft, offsetTop, offsetWidth, offsetHeight].join();
    if (position === placedAt) return;

    placedAt = position;
    highlight.toggleAttribute("data-gliding", glide);
    highlight.style.transform = `translate(${offsetLeft}px, ${offsetTop}px)`;
    highlight.style.width = `${offsetWidth}px`;
    highlight.style.height = `${offsetHeight}px`;
  }

  const resizeObserver = new ResizeObserver(() => {
    if (!activeRow) return;
    if (activeRow.isConnected) place(activeRow, false);
    else moveTo(null);
  });

  function moveTo(row: HTMLElement | null) {
    if (row === activeRow) return;

    const wasVisible = activeRow !== null;
    if (activeRow) resizeObserver.unobserve(activeRow);
    activeRow = row;
    highlight.toggleAttribute("data-visible", row !== null);
    if (!row) return;

    place(row, wasVisible);
    highlight.dataset.tone = row.dataset.fluidHover;
    resizeObserver.observe(row);
  }

  function onPointerOver(event: PointerEvent) {
    if (event.pointerType !== "mouse" || !(event.target instanceof Element)) {
      return;
    }
    const row = event.target.closest<HTMLElement>("[data-fluid-hover]");
    moveTo(row && list?.contains(row) ? row : null);
  }

  function onPointerLeave() {
    moveTo(null);
  }

  resizeObserver.observe(list);
  list.addEventListener("pointerover", onPointerOver);
  list.addEventListener("pointerleave", onPointerLeave);

  return () => {
    resizeObserver.disconnect();
    list.removeEventListener("pointerover", onPointerOver);
    list.removeEventListener("pointerleave", onPointerLeave);
  };
}

export function FluidHover({ className }: { className?: string }) {
  return (
    <span
      ref={attachFluidHover}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute top-0 left-0 -z-1 bg-soft opacity-0 transition-opacity duration-90 ease-(--ease-smooth) data-gliding:transition-[transform,width,height,background-color,opacity] data-visible:opacity-100 data-[tone=danger]:bg-danger-soft dark:data-[tone=danger]:bg-red-400/15",
        className,
      )}
    />
  );
}
