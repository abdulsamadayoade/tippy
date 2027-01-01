import { brand } from "@/data/brand";
import { MINIMUM_WITHDRAWAL } from "@/data/constants";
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

export type TipReceivedStats = {
  monthTotal: number;
  monthCount: number;
  balance: number;
  firstTip: boolean;
};

export type TipReceivedEmail = {
  tipperName: string | null;
  amount: number;
  note: string | null;
  tippedAt: Date;
  creatorUsername: string;
  paymentReference: string;
  stats: TipReceivedStats | null;
};

function tipCount(count: number) {
  return `${count} ${count === 1 ? "tip" : "tips"}`;
}

function balanceHint(balance: number) {
  return balance >= MINIMUM_WITHDRAWAL
    ? "Enough to withdraw"
    : `${formatNaira(MINIMUM_WITHDRAWAL - balance)} more to withdraw`;
}

function statHtml(label: string, value: string, hint: string) {
  return `<p style="margin:0;font-size:13px;line-height:1.5;color:${brand.muted};">${label}</p>
                      <p style="margin:2px 0 0;font-size:20px;line-height:1.35;font-weight:600;color:${brand.heading};">${value}</p>
                      <p style="margin:2px 0 0;font-size:12px;line-height:1.5;color:${brand.muted};">${hint}</p>`;
}

function statsHtml({ monthTotal, monthCount, balance }: TipReceivedStats) {
  return `<tr>
              <td style="padding-top:28px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eeeeee;">
                  <tr>
                    <td width="50%" style="padding:22px 12px 0 0;vertical-align:top;">
                      ${statHtml("This month", formatNaira(monthTotal), `From ${tipCount(monthCount)}`)}
                    </td>
                    <td width="50%" style="padding:22px 0 0 12px;vertical-align:top;">
                      ${statHtml("Your balance", formatNaira(balance), balanceHint(balance))}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>`;
}

export function tipReceivedHtml({
  tipperName,
  amount,
  note,
  tippedAt,
  creatorUsername,
  paymentReference,
  stats,
}: TipReceivedEmail) {
  const from = tipperName ?? "someone anonymous";
  const heading = stats?.firstTip ? "Your first tip!" : "You’ve got a tip";

  return emailHtml({
    title: heading,
    preview: note ? `“${note}”` : `${formatNaira(amount)} from ${from}`,
    header: "tip",
    rows: [
      amountHtml({ heading, amount, line: `from ${strongHtml(from)}` }),
      note ? noteHtml(note) : null,
      buttonHtml(`${SITE_URL}/overview`, "See it on your dashboard"),
      stats ? statsHtml(stats) : null,
      detailsHtml([
        ["Sent", formatSentAt(tippedAt)],
        ["Reference", escapeHtml(paymentReference)],
        [
          "Your page",
          linkHtml(
            `${SITE_URL}/${creatorUsername}`,
            `tippy.cash/${creatorUsername}`,
          ),
        ],
      ]),
    ],
    footer: "We email you whenever someone tips you on Tippy.",
  });
}

export function tipReceivedText({
  tipperName,
  amount,
  note,
  tippedAt,
  creatorUsername,
  paymentReference,
  stats,
}: TipReceivedEmail) {
  return emailText([
    `${stats?.firstTip ? "Your first tip!" : "You’ve got a tip"}\n${formatNaira(amount)} from ${tipperName ?? "someone anonymous"}`,
    note && `“${note}”`,
    `See it on your dashboard: ${SITE_URL}/overview`,
    stats &&
    `This month: ${formatNaira(stats.monthTotal)} from ${tipCount(stats.monthCount)}\nYour balance: ${formatNaira(stats.balance)} (${balanceHint(stats.balance)})`,
    `Sent: ${formatSentAt(tippedAt)}\nReference: ${paymentReference}\nYour page: ${SITE_URL}/${creatorUsername}`,
  ]);
}
