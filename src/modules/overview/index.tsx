"use client";

import { useState } from "react";
import Link from "next/link";
import { TipList } from "@/modules/creator/components/tip-list";
import { MetricCard } from "@/modules/creator/components/metric-card";
import { formatNaira } from "@/lib/utils";
import { SummaryBanner } from "./components/summary-banner";
import { ShareButton } from "./components/share-button";
import type { TipPeriod, OverviewProps } from "./types";

export function Overview({
  hasPayableBalance,
  displayName,
  username,
  avatarUrl,
  tips,
  summary,
  periodTotals,
  automaticPayoutActive,
}: OverviewProps) {
  const [period, setPeriod] = useState<TipPeriod>(periodTotals.month.count > 0 ? "month" : "all");
  const periodSummary = periodTotals[period];
  const firstName = displayName.trim().split(/\s+/, 1)[0];

  return (
    <section
      id="creator-overview-panel"
      aria-labelledby="creator-overview-link">
      <div className="flex items-center justify-between gap-3">
        <h1 className="min-w-0 text-xl leading-page-heading font-medium tracking-display wrap-anywhere text-main-heading">
          {firstName ? `Good to see you, ${firstName}.` : "Good to see you."}
        </h1>
        <ShareButton
          displayName={displayName}
          username={username}
          avatarUrl={avatarUrl}
        />
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3 max-dashboard:grid-cols-2 max-phone-sm:grid-cols-1">
        <SummaryBanner
          total={periodSummary.total}
          count={periodSummary.count}
          automaticPayoutActive={automaticPayoutActive}
          period={period}
          onPeriodChange={setPeriod}
          hasPayableBalance={hasPayableBalance}
        />

        <MetricCard label="Supporters" value={String(summary.supporters)} />
        <MetricCard label="Largest tip" value={formatNaira(summary.largest)} />
        <MetricCard
          className="max-dashboard:col-span-2 max-phone-sm:col-span-1"
          label="Average tip"
          value={formatNaira(summary.average)}
        />
      </div>

      <section className="mt-7" aria-labelledby="recent-tips-heading">
        <div className="flex items-baseline justify-between gap-3">
          <h2
            className="text-base font-medium text-main-heading"
            id="recent-tips-heading">
            Latest tips
          </h2>
          {summary.count > tips.length && (
            <Link
              className="relative text-ui-sm font-medium text-body-text/80 transition-colors duration-150 hover:text-main-heading max-sm:after:absolute max-sm:after:-inset-x-2 max-sm:after:-top-3.5 max-sm:after:-bottom-3"
              href="/tips">
              View all
            </Link>
          )}
        </div>
        <TipList className="mt-3" tips={tips} />
      </section>
    </section>
  );
}
