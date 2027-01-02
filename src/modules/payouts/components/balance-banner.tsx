import { CheckIcon } from "@/components/icons/check";
import { PayoutsIcon } from "@/components/icons/payouts";
import { MINIMUM_AUTO_PAYOUT, MINIMUM_WITHDRAWAL } from "@/data/constants";
import { formatDate, formatNaira, getNextPayoutDate } from "@/lib/utils";
import type { BalanceBannerProps } from "../types";

export function BalanceBanner({
  total,
  blockedReason,
  hasAccount,
  autoPayout,
  canWithdraw,
  withdrawalRequested,
  onWithdraw,
}: BalanceBannerProps) {
  const nextPayoutDate = formatDate(getNextPayoutDate(), {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <article className="creator-banner-grid mt-5 flex flex-wrap items-end justify-between gap-4 rounded-[18px] bg-primary p-6 text-white max-phone:p-5">
      <div>
        <p className="text-xs font-medium tracking-label text-white/70 uppercase">
          Available balance
        </p>
        <strong className="mt-2.5 block text-2xl font-medium tracking-display">
          {formatNaira(total)}
        </strong>
        <small className="mt-2.5 block text-xs text-white/70">
          {blockedReason
            ? blockedReason
            : hasAccount && autoPayout
              ? `Next automatic payout · ${nextPayoutDate} · min ${formatNaira(MINIMUM_AUTO_PAYOUT)}`
              : `Automatic payouts are off · withdraw from ${formatNaira(MINIMUM_WITHDRAWAL)}`}
        </small>
      </div>
      {hasAccount && (
        <button
          className="major-button text-[#292929] major-button-light inline-flex cursor-pointer items-center gap-1.75 rounded-full bg-white px-3.5 py-2 text-ui-sm leading-4.5 font-medium transition-transform duration-100 active:scale-[0.98] disabled:cursor-default disabled:opacity-70 max-sm:before:absolute max-sm:before:inset-x-0 max-sm:before:-inset-y-1.25"
          type="button"
          data-no-hover
          data-cuelume-press=""
          data-cuelume-release=""
          disabled={!canWithdraw}
          onClick={onWithdraw}>
          {withdrawalRequested ? (
            <CheckIcon className="size-4.5" />
          ) : (
            <PayoutsIcon className="size-4.5" />
          )}
          {withdrawalRequested
            ? "Withdrawal pending"
            : blockedReason
              ? "Withdrawals paused"
              : canWithdraw
                ? "Withdraw now"
                : total
                  ? `${formatNaira(MINIMUM_WITHDRAWAL - total)} to go`
                  : "No balance"}
        </button>
      )}
    </article>
  );
}
