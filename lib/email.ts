import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

type EmailType =
  | "new_actor"
  | "new_play"
  | "admin_push"
  | "event_invite"
  | "password_reset";

const LABELS: Record<EmailType, { tag: string; cta: string }> = {
  new_actor: { tag: "New Cast Member", cta: "View Profile" },
  new_play: { tag: "New Play", cta: "View Play" },
  admin_push: { tag: "Announcement", cta: "Open Cast Handasa" },
  event_invite: { tag: "You're Invited", cta: "Open Event" },
  password_reset: { tag: "Password Reset", cta: "Reset Password" },
};

import { esc, FONT } from "./invite-email";

export function renderEmail({
  type,
  title,
  message,
  url,
  appUrl,
}: {
  type: EmailType;
  title: string;
  message?: string;
  url: string;
  appUrl: string;
}) {
  const { tag, cta } = LABELS[type];
  const body = message
    ? `<p style="margin:0 0 28px;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#3f4651;white-space:pre-line;">${esc(message)}</p>`
    : "";

  // table layout + inline styles: the only thing Gmail/Outlook render reliably
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;600&display=swap" rel="stylesheet">
<title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#eceef1;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(message ?? title)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eceef1;padding:32px 12px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;">
    <tr><td align="center" style="background:#111821;padding:28px 24px 22px;">
      <img src="${appUrl}/android-chrome-192x192.png" width="88" height="88" alt="Cast Handasa" style="display:block;border:0;">
      <div style="margin-top:10px;font-family:${FONT};font-size:12px;letter-spacing:4px;color:#a9adb5;text-transform:uppercase;">Engineering Theatre Cast</div>
    </td></tr>
    <tr><td style="height:3px;background:linear-gradient(90deg,#111821,#c9ccd2,#111821);background-color:#c9ccd2;font-size:0;line-height:0;">&nbsp;</td></tr>
    <tr><td style="padding:36px 40px 40px;">
      <div style="font-family:${FONT};font-size:12px;letter-spacing:3px;color:#7b818c;text-transform:uppercase;margin-bottom:10px;">${tag}</div>
      <h1 style="margin:0 0 18px;font-family:${FONT};font-weight:600;font-size:28px;line-height:1.25;color:#111821;">${esc(title)}</h1>
      ${body}
      <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:10px;background:#111821;">
        <a href="${url}" style="display:inline-block;padding:14px 30px;font-family:${FONT};font-size:15px;letter-spacing:1.5px;text-transform:uppercase;color:#ffffff;text-decoration:none;">${cta} &rarr;</a>
      </td></tr></table>
    </td></tr>
    <tr><td style="padding:22px 40px;border-top:1px solid #eceef1;font-family:Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:#8a909a;">
      You're receiving this because you're part of the Cast Handasa cast.<br>
      <a href="${appUrl}/profile" style="color:#111821;">Turn off email notifications</a> in your profile.
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;
}

export async function sendBulkEmail({
  to,
  type,
  subject,
  message,
  link,
  html: customHtml,
}: {
  to: string[];
  type: EmailType;
  subject: string;
  message?: string;
  link?: string;
  /** prebuilt body (e.g. renderInvite); replaces the default template */
  html?: string;
}) {
  if (!resend) return console.warn("RESEND_API_KEY missing, skipping email");
  // Resend rejects the whole batch if any address uses a reserved test domain (seed users)
  to = to.filter((e) => !/@(.+\.)?(example\.(com|org|net)|[^@]+\.(test|invalid|localhost))$/i.test(e));
  if (to.length === 0) return;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const url = `${appUrl}${link ?? "/"}`;
  const html =
    customHtml ?? renderEmail({ type, title: subject, message, url, appUrl });
  const text = `${subject}\n\n${message ? message + "\n\n" : ""}${url}\n\nTurn off emails: ${appUrl}/profile`;

  // Resend batch limit is 100 emails per call; one email per recipient keeps addresses private
  for (let i = 0; i < to.length; i += 100) {
    const { error } = await resend.batch.send(
      to.slice(i, i + 100).map((email) => ({
        from: process.env.EMAIL_FROM ?? "Cast Handasa <onboarding@resend.dev>",
        to: email,
        subject,
        html,
        text,
      })),
    );
    if (error) console.error("Resend batch failed:", error);
  }
}
