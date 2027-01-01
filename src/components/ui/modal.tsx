"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useModalTransition } from "@/hooks/use-modal-transition";
import { cn } from "@/lib/cn";
import { SheetHandle } from "./sheet-handle";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const ANCHOR_GAP = 10;

function placeByAnchor(dialog: HTMLElement, anchor: HTMLElement) {
  const rect = anchor.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const above = rect.top + rect.height / 2 > clientHeight / 2;

  const place = {
    "--anchor-right": `${Math.max(16, clientWidth - rect.right)}px`,
    "--anchor-top": above ? "auto" : `${rect.bottom + ANCHOR_GAP}px`,
    "--anchor-bottom": above
      ? `${clientHeight - rect.top + ANCHOR_GAP}px`
      : "auto",
    "--anchor-room": `${(above ? rect.top : clientHeight - rect.bottom) - ANCHOR_GAP - 16}px`,
    "--anchor-origin": above ? "bottom right" : "top right",
  };

  for (const [name, value] of Object.entries(place)) {
    dialog.style.setProperty(name, value);
  }
}

type ModalProps = {
  open: boolean;
  onClose: () => void;
  labelledBy?: string;
  describedBy?: string;
  dismissible?: boolean;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  anchorRef?: React.RefObject<HTMLElement | null>;
  className?: string;
  children: ReactNode;
};

export function Modal({
  open,
  onClose,
  labelledBy,
  describedBy,
  dismissible = true,
  initialFocusRef,
  anchorRef,
  className,
  children,
}: ModalProps) {
  const {
    isMounted,
    isOpen,
    isClosing,
    phase,
    open: startOpen,
    close: startClose,
  } = useModalTransition();
  const dialogRef = useRef<HTMLDivElement>(null);

  const dismissibleRef = useRef(dismissible);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    dismissibleRef.current = dismissible;
    onCloseRef.current = onClose;
  }, [dismissible, onClose]);

  useEffect(() => {
    if (open) startOpen();
    else startClose();
  }, [open, startOpen, startClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previouslyFocused =
      anchorRef?.current ?? (document.activeElement as HTMLElement | null);
    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      const target = initialFocusRef?.current ?? dialogRef.current;
      target?.focus();
    });

    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!dismissibleRef.current) return;
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      const focusable = Array.from(
        dialog?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? [],
      ).filter((element) => !element.closest("[inert]"));

      if (!dialog || !focusable.length) {
        event.preventDefault();
        dialog?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!dialog.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeydown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeydown);

      if (previouslyFocused?.isConnected) {
        window.requestAnimationFrame(() => previouslyFocused.focus());
      }
    };
  }, [isOpen, initialFocusRef, anchorRef]);

  useLayoutEffect(() => {
    if (!isMounted || !anchorRef) return;

    const place = () => {
      if (dialogRef.current && anchorRef.current) {
        placeByAnchor(dialogRef.current, anchorRef.current);
      }
    };

    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [isMounted, isOpen, anchorRef]);

  if (!isMounted) return null;

  const modal = (
    <div
      className={cn(
        "fixed inset-0 z-50 flex opacity-0 transition-opacity ease-(--ease-smooth) data-[state=open]:opacity-100 data-[state=closing]:pointer-events-none data-[state=open]:starting:opacity-0 motion-reduce:transition-none",
        "duration-(--modal-close-dur) data-[state=open]:duration-250",
        anchorRef
          ? "items-end bg-black/40 sm:bg-transparent"
          : "items-center justify-center bg-ink/40 p-4 dark:bg-black/40",
      )}
      data-state={phase}
      role="presentation"
      inert={isClosing}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && dismissible) onClose();
      }}>
      <div
        ref={dialogRef}
        className={cn(
          "pointer-events-none ease-(--ease-smooth) data-[state=open]:pointer-events-auto motion-reduce:transition-none",
          "duration-250 data-[state=closing]:duration-(--modal-close-dur)",
          anchorRef
            ? cn(
              "w-full translate-y-full transition-[translate,scale,opacity] data-[state=open]:translate-y-0",
              "sm:absolute sm:top-(--anchor-top) sm:right-(--anchor-right) sm:bottom-(--anchor-bottom) sm:max-h-(--anchor-room) sm:origin-(--anchor-origin) sm:translate-y-0 sm:scale-[0.97] sm:opacity-0 sm:data-[state=open]:scale-100 sm:data-[state=open]:opacity-100",
            )
            : "origin-center scale-[0.96] opacity-0 transition-[scale,opacity] will-change-[scale,opacity] data-[state=open]:scale-100 data-[state=open]:opacity-100 data-[state=open]:starting:scale-[0.96] data-[state=open]:starting:opacity-0",
          className,
        )}
        data-state={phase}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}>
        {anchorRef && <SheetHandle sheetRef={dialogRef} onDismiss={onClose} />}
        {children}
      </div>
    </div>
  );

  return anchorRef ? createPortal(modal, document.body) : modal;
}
