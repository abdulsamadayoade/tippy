import { brand } from "@/data/brand";
import { Resend } from "resend";
import { reportError } from "@/lib/monitoring";
import { formatNaira } from "@/lib/utils";
import { escapeHtml } from "./emails/escape-html";
import { magicLinkHtml, magicLinkText } from "./emails/magic-link";
import {
  payoutPaidHtml,
  payoutPaidText,
  type PayoutPaidEmail,
} from "./emails/payout-paid";
import {
  tipReceiptHtml,
  tipReceiptText,
  type TipReceiptEmail,
} from "./emails/tip-receipt";
import {
  tipReceivedHtml,
  tipReceivedText,
  type TipReceivedEmail,
} from "./emails/tip-received";

const resend = new Resend(process.env.RESEND_API_KEY);
const EMAIL_FROM = process.env.EMAIL_FROM ?? "Tippy <login@tippy.cash>";
const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL ?? "hello@tippy.cash";

export async function sendMagicLinkEmail({
  email,
  url,
  token,
}: {
  email: string;
  url: string;
  token: string;
}) {
  const { error } = await resend.emails.send(
    {
      from: EMAIL_FROM,
      to: [email],
      subject: "Your one-tap sign-in link",
      html: magicLinkHtml(url),
      text: magicLinkText(url),
    },
    { idempotencyKey: `magic-link/${token}` },
  );

  if (error) {
    const failure = new Error(`Magic link email failed: ${error.message}`);
    reportError(failure, {
      category: "email.resend",
      tags: { resendErrorName: error.name },
    });
    throw failure;
  }
}

export async function sendTipReceivedEmail({
  to,
  ...tip
}: TipReceivedEmail & { to: string }) {
  const { error } = await resend.emails.send(
    {
      from: EMAIL_FROM,
      to: [to],
      subject: `You received a ${formatNaira(tip.amount)} tip`,
      html: tipReceivedHtml(tip),
      text: tipReceivedText(tip),
      tags: [{ name: "kind", value: "tip-received" }],
    },
    { idempotencyKey: `tip-received/${tip.paymentReference}` },
  );

  if (error) {
    reportError(new Error(`Tip notification email failed: ${error.message}`), {
      category: "email.resend",
      tags: { kind: "tip-received", resendErrorName: error.name },
    });
  }
}

export async function sendTipReceiptEmail({
  to,
  ...tip
}: TipReceiptEmail & { to: string }) {
  const { error } = await resend.emails.send(
    {
      from: EMAIL_FROM,
      to: [to],
      subject: `Your ${formatNaira(tip.amount)} tip to ${tip.creatorDisplayName}`,
      html: tipReceiptHtml(tip),
      text: tipReceiptText(tip),
      tags: [{ name: "kind", value: "tip-receipt" }],
    },
    { idempotencyKey: `tip-receipt/${tip.paymentReference}` },
  );

  if (error) {
    reportError(new Error(`Tip receipt email failed: ${error.message}`), {
      category: "email.resend",
      tags: { kind: "tip-receipt", resendErrorName: error.name },
    });
  }
}

export async function sendPayoutPaidEmail({
  to,
  ...payout
}: PayoutPaidEmail & { to: string }) {
  const { error } = await resend.emails.send(
    {
      from: EMAIL_FROM,
      to: [to],
      subject: `Your ${formatNaira(payout.amount)} payout is on the way`,
      html: payoutPaidHtml(payout),
      text: payoutPaidText(payout),
      tags: [{ name: "kind", value: "payout-paid" }],
    },
    { idempotencyKey: `payout-paid/${payout.paymentReference}` },
  );

  if (error) {
    reportError(new Error(`Payout paid email failed: ${error.message}`), {
      category: "email.resend",
      tags: { kind: "payout-paid", resendErrorName: error.name },
    });
  }
}

function internalRelayHtml(rows: [string, string][]) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" cellpadding="0" cellspacing="0" style="max-width:560px;padding:24px 16px;">
      ${rows
        .map(
          ([label, value]) => `<tr>
        <td style="font-size:12px;font-weight:600;color:${brand.muted};padding:6px 16px 6px 0;vertical-align:top;white-space:nowrap;">${label}</td>
        <td style="font-size:14px;line-height:1.55;color:${brand.heading};padding:6px 0;">${escapeHtml(value)}</td>
      </tr>`,
        )
        .join("\n      ")}
    </table>
  </body>
</html>`;
}

export async function sendSupportRequestEmail({
  name,
  email,
  topic,
  message,
}: {
  name: string;
  email: string;
  topic: string;
  message: string;
}) {
  const { error } = await resend.emails.send({
    from: EMAIL_FROM,
    to: [SUPPORT_EMAIL],
    replyTo: email,
    subject: `[Support] ${topic} — ${name || email}`,
    html: internalRelayHtml([
      ["From", name ? `${name} <${email}>` : email],
      ["Topic", topic],
      ["Message", message],
    ]),
    text: `From: ${name ? `${name} <${email}>` : email}\nTopic: ${topic}\n\n${message}`,
    tags: [{ name: "kind", value: "support-request" }],
  });

  if (error) {
    const failure = new Error(`Support request email failed: ${error.message}`);
    reportError(failure, {
      category: "email.resend",
      tags: { kind: "support-request", resendErrorName: error.name },
    });
    throw failure;
  }
}

export async function sendAbuseReportEmail({
  username,
  reason,
  details,
  reporterEmail,
  reportId,
}: {
  username: string;
  reason: string;
  details: string | null;
  reporterEmail: string | null;
  reportId: string;
}) {
  const { error } = await resend.emails.send({
    from: EMAIL_FROM,
    to: [SUPPORT_EMAIL],
    replyTo: reporterEmail ?? undefined,
    subject: `[Report] ${reason} — tippy.cash/${username}`,
    html: internalRelayHtml([
      ["Page", `tippy.cash/${username}`],
      ["Reason", reason],
      ["Details", details || "—"],
      ["Reporter", reporterEmail || "Not provided"],
      ["Report ID", reportId],
    ]),
    text: `Page: tippy.cash/${username}\nReason: ${reason}\nDetails: ${details || "—"}\nReporter: ${reporterEmail || "Not provided"}\nReport ID: ${reportId}`,
    tags: [{ name: "kind", value: "abuse-report" }],
  });

  if (error) {
    const failure = new Error(`Abuse report email failed: ${error.message}`);
    reportError(failure, {
      category: "email.resend",
      tags: { kind: "abuse-report", resendErrorName: error.name },
    });
    throw failure;
  }
}
