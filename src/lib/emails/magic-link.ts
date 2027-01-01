import { brand } from "@/data/brand";
import { buttonHtml, emailHtml, emailText, linkHtml } from "./layout";

const HEADING = "Sign in to Tippy";
const EXPIRY = "This link works once and expires in 5 minutes.";
const NOT_YOU =
  "Didn’t ask for this? Ignore this email. Nobody can sign in without the link.";

export function magicLinkHtml(url: string) {
  return emailHtml({
    title: HEADING,
    preview: EXPIRY,
    header: "stamps",
    rows: [
      `<tr>
                    <td>
                      <h1 style="margin:0;font-size:26px;line-height:1.3;font-weight:700;letter-spacing:-0.01em;color:${brand.primary};">${HEADING}</h1>
                      <p style="margin:8px 0 0;font-size:16px;line-height:1.5;color:${brand.body};">Tap the button and you’re in, no password needed. ${EXPIRY}</p>
                    </td>
                  </tr>`,
      buttonHtml(url, "Sign in"),
      `<tr>
                    <td style="padding-top:28px;">
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #eeeeee;">
                        <tr>
                          <td style="padding-top:20px;font-size:13px;line-height:1.5;color:${brand.muted};">
                            Button not working? Copy this link into your browser:
                            <p style="margin:6px 0 0;word-break:break-all;">${linkHtml(url, url)}</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>`,
    ],
    footer: NOT_YOU,
  });
}

export function magicLinkText(url: string) {
  return emailText([`${HEADING}: ${url}`, EXPIRY, NOT_YOU]);
}
