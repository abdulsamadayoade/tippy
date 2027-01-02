"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BalanceBanner } from "./components/balance-banner";
import { PastPayouts } from "./components/past-payouts";
import { PayoutAccountCard } from "./components/payout-account-card";
import { IdentityCard } from "./components/identity-card";
import { WithdrawModal } from "./components/withdraw-modal";
import { MINIMUM_WITHDRAWAL } from "@/data/constants";
import type { PayoutsProps } from "./types";

export function Payouts({
  balance,
  account,
  autoPayout,
  payouts,
  identityVerified,
  environment,
  destination,
  payoutBlockReason,
  payoutsChanged,
}: PayoutsProps) {
  const router = useRouter();
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  useEffect(() => {
    let left = false;

    // Promises sent from the server can't be chained with .catch().
    payoutsChanged.then(
      (changed) => {
        if (changed && !left) router.refresh();
      },
      () => undefined,
    );

    return () => {
      left = true;
    };
  }, [payoutsChanged, router]);

  const destinationKey = `${destination?.id ?? "none"}:${destination?.revision ?? 0}:${environment}`;
  const blockedReason =
    payoutBlockReason ??
    (account && !identityVerified
      ? "Verify your identity to enable withdrawals."
      : null);

  const canWithdraw =
    balance >= MINIMUM_WITHDRAWAL && Boolean(account) && !blockedReason;
  const hasReservedWithdrawal = payouts.some(
    ({ status }) => status === "pending" || status === "processing",
  );

  function openWithdraw() {
    if (!canWithdraw) return;
    setWithdrawOpen(true);
  }

  return (
    <section id="creator-payouts-panel" aria-labelledby="creator-payouts-link">
      <h1 className="text-xl leading-page-heading font-medium tracking-display text-main-heading">
        Payouts
      </h1>

      <BalanceBanner
        blockedReason={blockedReason}
        total={balance}
        hasAccount={Boolean(account)}
        autoPayout={autoPayout}
        canWithdraw={canWithdraw}
        withdrawalRequested={balance === 0 && hasReservedWithdrawal}
        onWithdraw={openWithdraw}
      />

      <PayoutAccountCard
        account={account}
        autoPayout={autoPayout}
        automaticPayoutBlocked={Boolean(blockedReason)}
        identityVerified={identityVerified}
      />

      {account && !identityVerified && <IdentityCard key={`identity:${destinationKey}`} />}

      <PastPayouts payouts={payouts} />

      <WithdrawModal
        key={destinationKey}
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        balance={balance}
        account={account}
        destination={destination}
        environment={environment}
      />
    </section>
  );
}
