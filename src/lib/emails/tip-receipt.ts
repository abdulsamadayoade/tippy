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
  linkHtml,
  noteHtml,
  strongHtml,
} from "./layout";

export type TipReceiptEmail = {
  creatorDisplayName: string;
  creatorUsername: string;
  tipperName: string | null;
  amount: number;
  note: string | null;
  tippedAt: Date;
  paymentReference: string;
};

const HEADING = "Your tip went through";

export function tipReceiptHtml({
  creatorDisplayName,
  creatorUsername,
  tipperName,
  amount,
  note,
  tippedAt,
  paymentReference,
}: TipReceiptEmail) {
  const pageUrl = `${SITE_URL}/${creatorUsername}`;

  return emailHtml({
    title: HEADING,
    preview: `Thanks for supporting ${creatorDisplayName}. Here’s your receipt.`,
    header: "tip",
    rows: [
      amountHtml({
        heading: HEADING,
        amount,
        line: `to ${strongHtml(creatorDisplayName)}. Thanks for the support!`,
      }),
      note ? noteHtml(note, "Your note") : null,
      buttonHtml(pageUrl, `Tip ${creatorDisplayName} again`),
      detailsHtml([
        ["Sent", formatSentAt(tippedAt)],
        ["Your name", tipperName ? escapeHtml(tipperName) : "Anonymous"],
        ["Their page", linkHtml(pageUrl, `tippy.cash/${creatorUsername}`)],
        ["Receipt no.", escapeHtml(paymentReference)],
      ]),
    ],
    footer: `You asked for this receipt when you sent a tip on Tippy.<br />
                Something wrong with the payment? ${linkHtml(`${SITE_URL}/refunds`, "See our refund policy")}`,
  });
}

export function tipReceiptText({
  creatorDisplayName,
  creatorUsername,
  tipperName,
  amount,
  note,
  tippedAt,
  paymentReference,
}: TipReceiptEmail) {
  return emailText([
    `${HEADING}\n${formatNaira(amount)} to ${creatorDisplayName}. Thanks for the support!`,
    note && `Your note: “${note}”`,
    `Sent: ${formatSentAt(tippedAt)}\nYour name: ${tipperName ?? "Anonymous"}\nReceipt no. ${paymentReference}`,
    `Tip ${creatorDisplayName} again: ${SITE_URL}/${creatorUsername}`,
    `Something wrong with the payment? ${SITE_URL}/refunds`,
  ]);
}
