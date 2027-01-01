import type { Tip, TipPeriodTotals, TipSummary, TipPeriod } from "@/types";

type SummaryBannerProps = {
  total: number;
  count: number;
  automaticPayoutActive: boolean;
  period: TipPeriod;
  onPeriodChange: (period: TipPeriod) => void;
  hasPayableBalance: boolean;
};

type PeriodMenuProps = {
  period: TipPeriod;
  onPeriodChange: (period: TipPeriod) => void;
};

type OverviewProps = {
  hasPayableBalance: boolean;
  displayName: string;
  username: string;
  avatarUrl: string | null;
  tips: Tip[];
  summary: TipSummary;
  periodTotals: TipPeriodTotals;
  automaticPayoutActive: boolean;
};

export type {
  TipPeriod,
  SummaryBannerProps,
  PeriodMenuProps,
  OverviewProps,
};
