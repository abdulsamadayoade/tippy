"use client";

import { useRef, type PointerEvent, type RefObject } from "react";

type SheetHandleProps = {
  sheetRef: RefObject<HTMLElement | null>;
  onDismiss: () => void;
};

export function SheetHandle({ sheetRef, onDismiss }: SheetHandleProps) {
  const startY = useRef<number | null>(null);

  function distance(event: PointerEvent) {
    return startY.current === null
      ? 0
      : Math.max(0, event.clientY - startY.current);
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    startY.current = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
    if (sheetRef.current) sheetRef.current.style.transitionProperty = "none";
  }

  function move(event: PointerEvent) {
    if (startY.current === null || !sheetRef.current) return;
    sheetRef.current.style.translate = `0 ${distance(event)}px`;
  }

  function end(event: PointerEvent, cancelled = false) {
    if (startY.current === null) return;
    const shouldDismiss = !cancelled && distance(event) > 80;
    startY.current = null;

    sheetRef.current?.style.removeProperty("transition-property");
    sheetRef.current?.style.removeProperty("translate");
    if (shouldDismiss) onDismiss();
  }

  return (
    <div
      className="-mt-2 flex h-7 cursor-grab touch-none items-center justify-center active:cursor-grabbing sm:hidden"
      aria-hidden="true"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={(event) => end(event, true)}>
      <span className="h-1 w-9 rounded-full bg-muted-text/35" />
    </div>
  );
}
