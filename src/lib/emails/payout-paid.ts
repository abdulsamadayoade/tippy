import { SITE_URL } from "@/lib/site";
import { formatNaira } from "@/lib/utils";
import { escapeHtml } from "./escape-html";
import {
  amountHtml,
  buttonHtml,
  detailsHtml,
  emailHtml,
  emailText,
  formatSentAt,
  strongHtml,
} from "./layout";

export type PayoutPaidEmail = {
  amount: number;
  creatorFeeAmount: number;
  bankName: string;
  accountLast4: string;
  paidAt: Date;
  paymentReference: string;
};

const HEADING = "Your payout is on the way";
const TIMING = "Bank transfers usually land within minutes.";

export function payoutPaidHtml({
  amount,
  creatorFeeAmount,
  bankName,
  accountLast4,
  paidAt,
  paymentReference,
}: PayoutPaidEmail) {
  return emailHtml({
    title: HEADING,
    preview: `${formatNaira(amount)} to your ${bankName} account. ${TIMING}`,
    header: "stamps",
    rows: [
      amountHtml({
        heading: HEADING,
        amount,
        line: `to your ${strongHtml(`${bankName} account ending ${accountLast4}`)}. ${TIMING}`,
      }),
      buttonHtml(`${SITE_URL}/payouts`, "View your payouts"),
      detailsHtml([
        ["From your balance", formatNaira(amount + creatorFeeAmount)],
        ["Transfer fee", formatNaira(creatorFeeAmount)],
        ["Sent to your bank", strongHtml(formatNaira(amount))],
      ]),
      detailsHtml([
        ["Sent", formatSentAt(paidAt)],
        ["Reference", escapeHtml(paymentReference)],
      ]),
    ],
    footer: "We email you whenever we send you a payout.",
  });
}

export function payoutPaidText({
  amount,
  creatorFeeAmount,
  bankName,
  accountLast4,
  paidAt,
  paymentReference,
}: PayoutPaidEmail) {
  return emailText([
    `${HEADING}\n${formatNaira(amount)} to your ${bankName} account ending ${accountLast4}. ${TIMING}`,
    `From your balance: ${formatNaira(amount + creatorFeeAmount)}\nTransfer fee: ${formatNaira(creatorFeeAmount)}\nSent to your bank: ${formatNaira(amount)}`,
    `Sent: ${formatSentAt(paidAt)}\nReference: ${paymentReference}`,
    `View your payouts: ${SITE_URL}/payouts`,
  ]);
}
