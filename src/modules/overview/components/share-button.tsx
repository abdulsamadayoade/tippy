"use client";

import { useRef, useState } from "react";
import { ShareIcon } from "@/components/icons/share";
import { Button } from "@/components/ui/button";
import { ShareSheet } from "@/modules/creator/components/share-sheet";
import type { ShareCreator } from "@/modules/creator/types";

export function ShareButton(creator: ShareCreator) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Button
        ref={buttonRef}
        variant="secondary"
        size="sm"
        className="relative min-h-9 px-3 after:absolute after:inset-x-0 after:-inset-y-1 max-phone:w-9 max-phone:px-0 max-phone:after:-inset-x-1"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}>
        <ShareIcon />
        <span className="text-ui-sm max-phone:sr-only">Share tip page</span>
      </Button>
      <ShareSheet
        {...creator}
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={buttonRef}
      />
    </>
  );
}
