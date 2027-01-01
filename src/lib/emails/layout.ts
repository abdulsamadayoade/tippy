import { brand } from "@/data/brand";
import { SITE_URL } from "@/lib/site";
import { formatNaira } from "@/lib/utils";
import { escapeHtml } from "./escape-html";

const FONT =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const ASSET_URL = SITE_URL.startsWith("https://")
  ? SITE_URL
  : "https://tippy.cash";

const TEXT_FOOTER =
  "Need help? hello@tippy.cash\nTippy is operated by Very Serious Company.";

function formatSentAt(date: Date) {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

function strongHtml(value: string) {
  return `<strong style="font-weight:600;color:${brand.heading};">${escapeHtml(value)}</strong>`;
}

function linkHtml(href: string, label: string) {
  return `<a href="${escapeHtml(href)}" style="color:${brand.primary};text-decoration:underline;">${escapeHtml(label)}</a>`;
}

function amountHtml({
  heading,
  amount,
  line,
}: {
  heading: string;
  amount: number;
  line: string;
}) {
  const formattedAmount = formatNaira(amount);
  const fontSize = formattedAmount.length > 10 ? 34 : 44;

  return `<tr>
                    <td>
                      <h1 style="margin:0;font-size:18px;line-height:1.4;font-weight:600;color:${brand.heading};">${escapeHtml(heading)}</h1>
                      <p style="margin:6px 0 0;font-size:${fontSize}px;line-height:1.15;font-weight:700;letter-spacing:-0.02em;color:${brand.primary};">${formattedAmount}</p>
                      <p style="margin:6px 0 0;font-size:16px;line-height:1.5;color:${brand.body};word-break:break-word;">${line}</p>
                    </td>
                  </tr>`;
}

function noteHtml(note: string, caption?: string) {
  return `<tr>
                    <td style="padding-top:24px;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f6eef9;border-radius:14px;">
                        <tr>
                          <td style="padding:18px 20px;">
                            ${caption ? `<p style="margin:0 0 4px;font-size:13px;line-height:1.5;color:${brand.muted};">${escapeHtml(caption)}</p>` : ""}
                            <p style="margin:0;font-size:17px;line-height:1.5;color:${brand.primary};word-break:break-word;">&ldquo;${escapeHtml(note)}&rdquo;</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>`;
}

function buttonHtml(href: string, label: string) {
  return `<tr>
                    <td style="padding-top:24px;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                        <tr>
                          <td align="center" bgcolor="${brand.primary}" style="background-color:${brand.primary};border-radius:999px;">
                            <a href="${escapeHtml(href)}" style="display:block;padding:15px 24px;font-size:15px;line-height:1.4;font-weight:600;color:#ffffff;text-decoration:none;word-break:break-word;">${escapeHtml(label)}</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>`;
}

function detailsHtml(rows: [string, string][]) {
  return `<tr>
                    <td style="padding-top:24px;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eeeeee;">
                        <tr><td colspan="2" style="height:14px;font-size:0;line-height:0;">&nbsp;</td></tr>
                        ${rows
      .map(
        ([label, value]) => `<tr>
                          <td style="padding:5px 16px 5px 0;font-size:13px;line-height:1.5;color:${brand.muted};vertical-align:top;white-space:nowrap;">${label}</td>
                          <td align="right" style="padding:5px 0;font-size:13px;line-height:1.5;color:${brand.heading};word-break:break-word;">${value}</td>
                        </tr>`,
      )
      .join("\n                        ")}
                      </table>
                    </td>
                  </tr>`;
}

function emailHtml({
  title,
  preview,
  header,
  rows,
  footer,
}: {
  title: string;
  preview: string;
  header: "tip" | "stamps";
  rows: (string | null)[];
  footer: string;
}) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light only" />
    <meta name="supported-color-schemes" content="light only" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:${brand.paper};font-family:${FONT};">
    <div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preview)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:${brand.paper};">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#ffffff;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="background-color:#fbd790;border-radius:20px 20px 0 0;font-size:24px;font-weight:600;color:${brand.primary};">
                <img src="${ASSET_URL}/images/email/${header}-header.jpg" width="480" alt="Tippy" style="display:block;width:100%;height:auto;border:0;border-radius:20px 20px 0 0;" />
              </td>
            </tr>
            <tr>
              <td style="padding:32px 28px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  ${rows.filter(Boolean).join("\n                  ")}
                </table>
              </td>
            </tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">
            <tr>
              <td align="center" style="padding:24px 12px 0;font-size:12px;line-height:1.6;color:${brand.muted};">
                ${footer}<br />
                Need help? <a href="mailto:hello@tippy.cash" style="color:${brand.primary};">hello@tippy.cash</a><br />
                Tippy is operated by Very Serious Company.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function emailText(parts: (string | null)[]) {
  return [...parts, TEXT_FOOTER].filter(Boolean).join("\n\n");
}

export {
  amountHtml,
  buttonHtml,
  detailsHtml,
  emailHtml,
  emailText,
  formatSentAt,
  linkHtml,
  noteHtml,
  strongHtml,
};
