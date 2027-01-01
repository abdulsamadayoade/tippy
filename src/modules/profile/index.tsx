"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { play } from "cuelume";
import { cn } from "@/lib/cn";
import { formatNaira, getErrorMessage } from "@/lib/utils";
import { reportError } from "@/lib/monitoring";
import { isValidEmail } from "@/modules/auth/utils";
import { MAXIMUM_TIP, MINIMUM_TIP } from "@/data/constants";
import { DEFAULT_SUGGESTED_INDEX, resolvePresets } from "./data";
import { AnimatedNaira } from "./components/animated-naira";
import { fireConfetti } from "./components/confetti";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/text-area";
import { TextInput } from "@/components/ui/text-input";
import { AmountCustom } from "@/components/ui/amount-custom";
import { AmountPreset } from "@/components/ui/amount-preset";
import { Header } from "./components/header";
import { ReportPage } from "./components/report-modal";
import { ArrowRightIcon } from "@/components/icons/arrow-right";
import { PlusIcon } from "@/components/icons/plus";
import { ErrorMessage } from "@/components/elements/error-message";
import { Logo } from "@/components/elements/logo";
import { Secured } from "@/components/elements/secured";
import { Success } from "./components/success";
import { TopBar } from "./components/top-bar";
import type {
  CheckoutResponse,
  PaymentPhase,
  ProfileProps,
  Step,
} from "./types";

async function waitForMonnify() {
  for (let attempt = 0; attempt < 40 && !window.MonnifySDK; attempt++) {
    await new Promise((resolve) => window.setTimeout(resolve, 200));
  }
  return window.MonnifySDK;
}

export function Profile({
  creator,
  viewerSignedIn,
  viewerIsOwner,
  monnify,
}: ProfileProps) {
  const presets = resolvePresets(creator.tipPresets, creator.categoryName);
  const defaultAmount = (
    presets.find(({ suggested }) => suggested) ??
    presets[DEFAULT_SUGGESTED_INDEX]
  ).amount;
  const [amount, setAmount] = useState(defaultAmount);
  // Tracked separately from the amount so typing ₦1,000 keeps the custom tile
  // selected instead of lighting up the ₦1,000 preset.
  const [customSelected, setCustomSelected] = useState(false);
  const [message, setMessage] = useState("");
  const [tipperName, setTipperName] = useState("");
  const [tipperEmail, setTipperEmail] = useState("");
  const [emailShown, setEmailShown] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [phase, setPhase] = useState<PaymentPhase>("idle");
  const [paymentError, setPaymentError] = useState("");
  const confettiRef = useRef<HTMLCanvasElement>(null);
  const checkRef = useRef<HTMLSpanElement>(null);
  const [checkState, setCheckState] = useState<"out" | "in">("out");
  const amountIsValid = creator.allowCustomAmount
    ? amount >= MINIMUM_TIP && amount <= MAXIMUM_TIP
    : presets.some((preset) => preset.amount === amount);
  const paying = phase !== "idle";
  const emailIsValid = tipperEmail.trim() === "" || isValidEmail(tipperEmail);

  function selectPreset(presetAmount: number) {
    setCustomSelected(false);
    setAmount(presetAmount);
  }

  function changeCustomAmount(customAmount: number) {
    setCustomSelected(true);
    setAmount(customAmount);
  }

  useEffect(() => {
    if (step !== "success") return;
    return fireConfetti(confettiRef.current);
  }, [step]);

  useEffect(() => {
    if (step !== "success") return;

    const frame = window.requestAnimationFrame(() => {
      if (checkRef.current) void checkRef.current.offsetWidth;
      setCheckState("in");
    });
    return () => window.cancelAnimationFrame(frame);
  }, [step]);

  function celebrateTip() {
    setPhase("idle");
    setStep("success");
    play("success");
  }

  function failTip() {
    setPhase("idle");
    setPaymentError(
      "Your payment didn’t complete, so no tip was sent. You can try again.",
    );
  }

  async function confirmTip(paymentReference: string) {
    for (let attempt = 0; attempt < 12; attempt++) {
      let status = "pending";

      try {
        const response = await fetch(`/api/tips/${paymentReference}`);
        const result = (await response.json()) as { status?: string };
        status = result.status ?? "pending";
      } catch {
        // Transient network failure — keep watching.
      }

      if (status === "success") {
        celebrateTip();
        return;
      }

      if (status === "failed") {
        failTip();
        return;
      }

      await new Promise((resolve) => window.setTimeout(resolve, 2000));
    }

    setPhase("idle");
    setPaymentError(
      "We couldn’t confirm your payment yet. If you were debited, your tip will come through shortly.",
    );
  }

  async function submitTip() {
    if (paying || !amountIsValid || !emailIsValid) return;

    if (!monnify) {
      setPaymentError("Payments aren’t available right now. Try again later.");
      return;
    }

    // Browsers only allow audio started by a tap. The success sound plays later,
    // after the payment is confirmed, so unlock audio now with an inaudible one.
    play("success", { volume: 0.0001 });

    setPhase("opening");
    setPaymentError("");

    const monnifySdk = await waitForMonnify();

    if (!monnifySdk) {
      setPaymentError(
        "We couldn’t load the secure payment window. Check your connection and try again.",
      );
      setPhase("idle");
      return;
    }

    let checkout: CheckoutResponse;

    try {
      const response = await fetch("/api/tips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: creator.username,
          amount,
          note: message,
          anonymous: !tipperName.trim(),
          tipperName,
          tipperEmail: tipperEmail.trim(),
        }),
      });

      const result = (await response.json()) as
        | CheckoutResponse
        | { message?: string };

      if (!response.ok || !("paymentReference" in result)) {
        throw new Error("message" in result ? result.message : undefined);
      }

      checkout = result;
    } catch (error) {
      reportError(error, {
        category: "checkout.start",
        tags: { creator: creator.username },
      });
      setPaymentError(
        getErrorMessage(
          error,
          "We couldn’t start your payment. Check your connection and try again.",
        ),
      );
      setPhase("idle");
      return;
    }

    // Guards the race between onComplete and the onClose that follows it.
    const settled = { current: false };

    monnifySdk.initialize({
      amount: checkout.amount,
      currency: "NGN",
      reference: checkout.paymentReference,
      customerFullName: checkout.customerFullName,
      customerEmail: checkout.customerEmail,
      apiKey: monnify.apiKey,
      contractCode: monnify.contractCode,
      paymentDescription: `Tip for ${creator.displayName}`,
      onComplete: () => {
        if (settled.current) return;
        settled.current = true;
        setPhase("confirming");
        void confirmTip(checkout.paymentReference);
      },
      onClose: () => {
        if (settled.current) return;
        settled.current = true;
        setPhase("idle");
      },
    });
  }

  function reset() {
    setAmount(defaultAmount);
    setCustomSelected(false);
    setMessage("");
    setTipperName("");
    setTipperEmail("");
    setEmailShown(false);
    setPaymentError("");
    setCheckState("out");
    setStep("form");
  }

  return (
    <>
      <Script
        src="https://sdk.monnify.com/plugin/monnify.js"
        strategy="afterInteractive"
      />
      <div className="min-h-screen flex flex-col justify-between">
        {viewerIsOwner && <TopBar />}

        <main className="md:min-h-screen overflow-x-hidden pt-10 flex-1 flex flex-col justify-between">
          <Header creator={creator} />

          <section
            className={cn(
              "bg-card-bg shadow-surface mx-auto w-full max-w-130",
              "mt-8 rounded-t-[18px] p-5 shadow-surface-raised",
            )}>
            <h2 className="sr-only">Support {creator.displayName}</h2>

            <fieldset
              className="min-w-0 transition-opacity duration-150 disabled:opacity-60"
              disabled={paying}>
              <div
                className="grid grid-cols-2 gap-2"
                role="group"
                aria-label="Tip amount">
                {presets.map((preset, index) => (
                  <AmountPreset
                    key={index}
                    amount={preset.amount}
                    label={preset.label}
                    suggested={preset.suggested}
                    selected={!customSelected && amount === preset.amount}
                    onSelect={() => selectPreset(preset.amount)}
                  />
                ))}
                {creator.allowCustomAmount && (
                  <AmountCustom
                    className="col-span-2"
                    value={amount}
                    selected={customSelected}
                    onSelect={() => changeCustomAmount(0)}
                    onValueChange={changeCustomAmount}
                    max={MAXIMUM_TIP}
                    error={
                      customSelected && amount > 0 && amount < MINIMUM_TIP
                        ? `Enter at least ${formatNaira(MINIMUM_TIP)}.`
                        : undefined
                    }
                  />
                )}
              </div>

              <TextArea
                containerClassName="mt-4"
                label={`Add a note for ${creator.displayName}`}
                visuallyHideLabel
                showCount
                id="tip-message"
                name="message"
                rows={2}
                maxLength={140}
                autoComplete="off"
                value={message}
                placeholder="Leave me a little note…"
                onChange={(event) => setMessage(event.target.value)}
              />

              <TextInput
                containerClassName="mt-2.5"
                label="Name (leave blank to stay anonymous)"
                visuallyHideLabel
                id="tipper-name"
                name="tipperName"
                type="text"
                autoComplete="name"
                maxLength={50}
                placeholder="Name (leave blank to stay anonymous)"
                value={tipperName}
                onChange={(event) => setTipperName(event.target.value)}
              />

              {emailShown ? (
                <TextInput
                  containerClassName="mt-2.5"
                  label="Email for your receipt"
                  visuallyHideLabel
                  id="tipper-email"
                  name="tipperEmail"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  autoFocus
                  maxLength={254}
                  placeholder="Email for your receipt"
                  value={tipperEmail}
                  error={
                    emailIsValid
                      ? undefined
                      : "Enter a valid email, or leave this blank."
                  }
                  onChange={(event) => setTipperEmail(event.target.value)}
                />
              ) : (
                <button
                  className="mt-1 -mb-2 flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-medium text-muted-text transition-colors duration-100 hover:text-body-text"
                  type="button"
                  onClick={() => setEmailShown(true)}>
                  <PlusIcon className="size-3.5" />
                  Get an email receipt
                </button>
              )}
            </fieldset>

            {paymentError && (
              <div className="mt-4">
                <ErrorMessage>{paymentError}</ErrorMessage>
              </div>
            )}

            <Button
              className={cn("w-full", !paymentError && "mt-4")}
              sound="none"
              disabled={!amountIsValid || !emailIsValid}
              loading={paying}
              loadingText={
                phase === "confirming"
                  ? "Confirming your tip…"
                  : "Opening payment…"
              }
              onClick={submitTip}>
              {amountIsValid ? (
                <span className="inline-flex items-baseline gap-1">
                  <span>Tip</span>
                  <AnimatedNaira value={amount} />
                </span>
              ) : (
                "Enter an amount"
              )}
            </Button>
            <Secured />
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-divider pt-4">
              <Link
                className="group relative flex items-center gap-1.5 text-xs text-muted-text max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:-inset-y-3.5 transition-colors duration-150 hover:text-main-heading [&_span]:text-sm [&_svg]:size-4"
                href="/">
                {!viewerSignedIn && "Get your own page on"}
                <Logo />
                {!viewerSignedIn && (
                  <ArrowRightIcon className="-ml-0.5 size-3! -rotate-45 max-phone-sm:hidden transition-[translate] duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
                )}
              </Link>
              <ReportPage username={creator.username} />
            </div>
          </section>

          {step === "success" && (
            <Success
              creatorName={creator.displayName}
              confettiRef={confettiRef}
              checkRef={checkRef}
              checkState={checkState}
              amount={amount}
              message={message}
              receiptEmail={tipperEmail.trim()}
              viewerSignedIn={viewerSignedIn}
              reset={reset}
            />
          )}
        </main>
      </div>
    </>
  );
}
