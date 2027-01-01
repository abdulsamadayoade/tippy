"use client";

import { useEffect, useRef, useState } from "react";
import { play } from "cuelume";
import { CheckIcon } from "@/components/icons/check";
import { CopyIcon } from "@/components/icons/copy";

export function ShareLinkCard({ username }: { username: string }) {
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | undefined>(undefined);

  async function copyTipLink() {
    const link = `${window.location.origin}/${username}`;

    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = link;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      textArea.remove();
    }

    play("success", { volume: 0.6 });
    setCopied(true);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
  }

  useEffect(() => {
    return () => window.clearTimeout(copyTimer.current);
  }, []);

  return (
    <article className="mt-3 flex flex-wrap items-center justify-between gap-3.5 rounded-surface bg-card-bg px-4.5 py-4 shadow-surface">
      <div>
        <span className="block text-ui-sm text-muted-text">
          Share your tip link
        </span>
        <strong className="mt-0.75 block text-base font-medium text-main-heading">
          {`tippy.cash/${username}`}
        </strong>
      </div>
      <button
        className="major-button inline-flex min-w-25.5 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-2.5 py-1 text-ui-sm leading-4.5 font-medium text-white transition-[background-color,transform] duration-150 active:scale-[0.985]"
        type="button"
        data-cuelume-press=""
        onClick={copyTipLink}>
        {copied ? (
          <CheckIcon className="size-4.5" />
        ) : (
          <CopyIcon className="size-4.5" />
        )}
        {copied ? "Copied" : "Copy link"}
      </button>
    </article>
  );
}
