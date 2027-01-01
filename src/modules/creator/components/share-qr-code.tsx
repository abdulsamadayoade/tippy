"use client";

import { useEffect, useRef, useState } from "react";
import { drawQrCard } from "../qr-card";
import { ErrorMessage } from "@/components/elements/error-message";
import { ExportIcon } from "@/components/icons/export";
import { Button } from "@/components/ui/button";
import type { ShareQrCodeProps } from "../types";

export function ShareQrCode({
  url,
  tipUrl,
  displayName,
  username,
}: ShareQrCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"drawing" | "ready" | "failed">(
    "drawing",
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let active = true;
    drawQrCard(canvas, { url, tipUrl, name: displayName }).then(
      () => active && setStatus("ready"),
      () => active && setStatus("failed"),
    );
    return () => {
      active = false;
    };
  }, [url, tipUrl, displayName]);

  function download() {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) {
        setStatus("failed");
        return;
      }

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `tippy-${username}-qr.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
    }, "image/png");
  }

  if (status === "failed") {
    return (
      <div className="mt-5">
        <ErrorMessage>
          We couldn&rsquo;t make your QR code. Close this and try again.
        </ErrorMessage>
      </div>
    );
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        className="mx-auto mt-4 aspect-4/5 w-60 rounded-2xl bg-soft"
        role="img"
        aria-label={`QR code that opens ${tipUrl}`}
      />
      <Button
        className="mt-4 min-h-11"
        fullWidth
        disabled={status !== "ready"}
        onClick={download}>
        <ExportIcon />
        Download
      </Button>
    </>
  );
}
