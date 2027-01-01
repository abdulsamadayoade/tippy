"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { play } from "cuelume";
import { copyText } from "@/lib/copy-text";
import { cn } from "@/lib/cn";
import { ArrowLeftIcon } from "@/components/icons/arrow-left";
import { CheckIcon } from "@/components/icons/check";
import { CloseIcon } from "@/components/icons/close";
import { CopyIcon } from "@/components/icons/copy";
import { MoreIcon } from "@/components/icons/more";
import { QrCodeIcon } from "@/components/icons/qr-code";
import { WhatsAppIcon } from "@/components/icons/whatsapp";
import { XIcon } from "@/components/icons/x";
import { Button } from "@/components/ui/button";
import { CreatorAvatar } from "@/components/ui/creator-avatar";
import { Modal } from "@/components/ui/modal";
import { ShareQrCode } from "./share-qr-code";
import type { ShareContentProps, ShareSheetProps } from "../types";

const SHARE_MESSAGE = "If you enjoy what I make, you can send me a tip here:";

const ACTION =
  "group flex cursor-pointer flex-col items-center gap-2 rounded-xl text-xs font-medium text-body-text";
const ACTION_ICON =
  "flex size-12 items-center justify-center rounded-full bg-soft text-main-heading transition-[background-color,scale] duration-150 ease-out group-hover:bg-line group-active:scale-[0.96]";
const PAGE =
  "px-5 pt-2 pb-3 transition-[translate,opacity,filter] duration-250 ease-(--ease-smooth)";
const PAGE_HIDDEN =
  "pointer-events-none absolute inset-x-0 top-0 opacity-0 blur-[3px]";
const PAGE_HEADER = "flex min-h-9 items-center gap-1 pr-9";
const PAGE_TITLE = "text-base font-medium tracking-display text-main-heading";

function CopyLink({ url, tipUrl }: { url: string; tipUrl: string }) {
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  async function copy() {
    if (!(await copyText(url))) {
      window.prompt("Copy your tip link", url);
      return;
    }

    play("success", { volume: 0.6 });
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="mt-5 flex items-center gap-3 rounded-full bg-soft p-1 pl-4">
      <span className="min-w-0 flex-1 truncate text-sm text-main-heading">
        {tipUrl}
      </span>
      <Button
        className="w-26"
        size="sm"
        aria-label={copied ? undefined : "Copy link"}
        onClick={copy}>
        {copied ? <CheckIcon className="size-4.5" /> : <CopyIcon />}
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </Button>
    </div>
  );
}

function ShareContent({
  displayName,
  username,
  avatarUrl,
  headingId,
  onClose,
}: ShareContentProps) {
  const [view, setView] = useState<"share" | "qr">("share");
  const pagesRef = useRef<HTMLDivElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const qrButtonRef = useRef<HTMLButtonElement>(null);
  const previousHeight = useRef<number | null>(null);
  const showingQr = view === "qr";
  const url = `${window.location.origin}/${username}`;
  const tipUrl = `tippy.cash/${username}`;
  const canShare = typeof navigator.share === "function";

  const links = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${SHARE_MESSAGE} ${url}`)}`,
      icon: <WhatsAppIcon className="size-5" aria-hidden="true" />,
    },
    {
      label: "X",
      href: `https://x.com/intent/post?text=${encodeURIComponent(SHARE_MESSAGE)}&url=${encodeURIComponent(url)}`,
      icon: <XIcon className="size-4" aria-hidden="true" />,
    },
  ];

  function showView(nextView: "share" | "qr") {
    previousHeight.current =
      pagesRef.current?.getBoundingClientRect().height ?? null;
    setView(nextView);
  }

  useLayoutEffect(() => {
    const pages = pagesRef.current;
    const from = previousHeight.current;
    if (!pages || from === null) return;
    previousHeight.current = null;

    const target = view === "qr" ? backButtonRef : qrButtonRef;
    target.current?.focus({ preventScroll: true });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const to = pages.getBoundingClientRect().height;
    const animation = pages.animate(
      { height: [`${from}px`, `${to}px`] },
      {
        duration: 250,
        easing: getComputedStyle(pages).getPropertyValue("--ease-smooth"),
      },
    );
    return () => animation.cancel();
  }, [view]);

  async function openDeviceShare() {
    try {
      await navigator.share({ text: SHARE_MESSAGE, url });
    } catch {
    }
  }

  return (
    <div className="relative -mt-2 -mb-3">
      <div ref={pagesRef} className="relative -mx-5 overflow-clip">
        <div
          className={cn(PAGE, showingQr && `${PAGE_HIDDEN} -translate-x-2`)}
          inert={showingQr}>
          <div className={PAGE_HEADER}>
            <h2 className={PAGE_TITLE} id={showingQr ? undefined : headingId}>
              Share your tip page
            </h2>
          </div>

          <div className="mt-4 flex flex-col items-center text-center">
            <CreatorAvatar
              name={displayName}
              seed={username}
              photoUrl={avatarUrl}
            />
            <p className="mt-3 max-w-full truncate text-base font-medium text-main-heading">
              {displayName}
            </p>
          </div>

          <CopyLink url={url} tipUrl={tipUrl} />

          <div
            className={cn(
              "mt-5 grid gap-2",
              canShare ? "grid-cols-4" : "grid-cols-3",
            )}>
            {links.map(({ label, href, icon }) => (
              <a
                className={ACTION}
                href={href}
                key={label}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Share on ${label}`}
                data-cuelume-press="">
                <span className={ACTION_ICON}>{icon}</span>
                {label}
              </a>
            ))}
            <button
              ref={qrButtonRef}
              className={ACTION}
              type="button"
              data-cuelume-press=""
              onClick={() => showView("qr")}>
              <span className={ACTION_ICON}>
                <QrCodeIcon className="size-5" />
              </span>
              QR code
            </button>
            {canShare && (
              <button
                className={ACTION}
                type="button"
                aria-label="More ways to share"
                data-cuelume-press=""
                onClick={openDeviceShare}>
                <span className={ACTION_ICON}>
                  <MoreIcon className="size-5" />
                </span>
                More
              </button>
            )}
          </div>
        </div>

        <div
          className={cn(PAGE, !showingQr && `${PAGE_HIDDEN} translate-x-2`)}
          inert={!showingQr}>
          <div className={PAGE_HEADER}>
            <Button
              ref={backButtonRef}
              variant="ghost"
              size="icon"
              className="-ml-2"
              sound="none"
              aria-label="Back to sharing options"
              onClick={() => showView("share")}>
              <ArrowLeftIcon />
            </Button>
            <h2 className={PAGE_TITLE} id={showingQr ? headingId : undefined}>
              Your QR code
            </h2>
          </div>

          <ShareQrCode
            url={url}
            tipUrl={tipUrl}
            displayName={displayName}
            username={username}
          />
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 -right-2"
        sound="none"
        aria-label="Close"
        onClick={onClose}>
        <CloseIcon size={24} className="size-5" />
      </Button>
    </div>
  );
}

export function ShareSheet({
  open,
  onClose,
  anchorRef,
  ...creator
}: ShareSheetProps) {
  const headingId = useId();

  return (
    <Modal
      open={open}
      onClose={onClose}
      anchorRef={anchorRef}
      labelledBy={headingId}
      className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-t-3xl bg-card-bg p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-menu sm:w-85 sm:rounded-3xl sm:pb-5">
      <ShareContent {...creator} headingId={headingId} onClose={onClose} />
    </Modal>
  );
}
