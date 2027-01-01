import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { bankAccount, creator, payout, tip } from "@/lib/db/schema";
import { user } from "@/lib/db/auth-schema";
import { getTipStats } from "@/lib/dashboard";
import {
  sendPayoutPaidEmail,
  sendTipReceiptEmail,
  sendTipReceivedEmail,
} from "@/lib/email";
import type { TipReceivedStats } from "@/lib/emails/tip-received";
import { computeAvailableBalance } from "@/lib/ledger";
import { reportError } from "@/lib/monitoring";

async function loadTipReceivedStats(
  creatorId: string,
  paymentReference: string,
): Promise<TipReceivedStats | null> {
  try {
    const [stats, balance] = await Promise.all([
      getTipStats(creatorId),
      computeAvailableBalance(db, creatorId),
    ]);

    return {
      monthTotal: stats.periods.month.total,
      monthCount: stats.periods.month.count,
      balance,
      firstTip: stats.summary.count === 1,
    };
  } catch (error) {
    reportError(error, {
      category: "tip.notification",
      tags: { kind: "tip-received-stats" },
      extra: { paymentReference },
    });
    return null;
  }
}

async function notifyTipSettled(paymentReference: string): Promise<void> {
  try {
    const [row] = await db
      .select({
        amount: tip.amount,
        note: tip.note,
        anonymous: tip.anonymous,
        tipperName: tip.tipperName,
        tipperEmail: tip.tipperEmail,
        createdAt: tip.createdAt,
        creatorId: creator.id,
        creatorDisplayName: creator.displayName,
        creatorUsername: creator.username,
        creatorEmail: user.email,
      })
      .from(tip)
      .innerJoin(creator, eq(tip.creatorId, creator.id))
      .innerJoin(user, eq(creator.userId, user.id))
      .where(eq(tip.paymentReference, paymentReference))
      .limit(1);

    if (!row) return;

    const tipperName = (!row.anonymous && row.tipperName?.trim()) || null;

    try {
      await sendTipReceivedEmail({
        to: row.creatorEmail,
        tipperName,
        amount: row.amount,
        note: row.note,
        tippedAt: row.createdAt,
        creatorUsername: row.creatorUsername,
        paymentReference,
        stats: await loadTipReceivedStats(row.creatorId, paymentReference),
      });
    } catch (error) {
      reportError(error, {
        category: "tip.notification",
        tags: { kind: "tip-received" },
        extra: { paymentReference },
      });
    }

    if (row.tipperEmail) {
      try {
        await sendTipReceiptEmail({
          to: row.tipperEmail,
          creatorDisplayName: row.creatorDisplayName,
          creatorUsername: row.creatorUsername,
          tipperName,
          amount: row.amount,
          note: row.note,
          tippedAt: row.createdAt,
          paymentReference,
        });
      } catch (error) {
        reportError(error, {
          category: "tip.notification",
          tags: { kind: "tip-receipt" },
          extra: { paymentReference },
        });
      }
    }
  } catch (error) {
    reportError(error, {
      category: "tip.notification",
      tags: { kind: "load" },
      extra: { paymentReference },
    });
  }
}

async function notifyPayoutPaid(paymentReference: string): Promise<void> {
  try {
    const [row] = await db
      .select({
        amount: payout.amount,
        creatorFeeAmount: payout.creatorFeeAmount,
        paidAt: payout.paidAt,
        creatorEmail: user.email,
        bankName: sql<string>`coalesce(${payout.destinationBankName}, ${bankAccount.bankName})`,
        accountLast4: sql<string>`coalesce(${payout.destinationLast4}, right(${bankAccount.accountNumber}, 4))`,
      })
      .from(payout)
      .innerJoin(creator, eq(payout.creatorId, creator.id))
      .innerJoin(user, eq(creator.userId, user.id))
      .innerJoin(bankAccount, eq(payout.bankAccountId, bankAccount.id))
      .where(eq(payout.paymentReference, paymentReference))
      .limit(1);

    if (!row) return;

    try {
      await sendPayoutPaidEmail({
        to: row.creatorEmail,
        amount: row.amount,
        creatorFeeAmount: row.creatorFeeAmount,
        bankName: row.bankName,
        accountLast4: row.accountLast4,
        paidAt: row.paidAt ?? new Date(),
        paymentReference,
      });
    } catch (error) {
      reportError(error, {
        category: "payout.notification",
        tags: { kind: "payout-paid" },
        extra: { paymentReference },
      });
    }
  } catch (error) {
    reportError(error, {
      category: "payout.notification",
      tags: { kind: "load" },
      extra: { paymentReference },
    });
  }
}

export { notifyTipSettled, notifyPayoutPaid };
