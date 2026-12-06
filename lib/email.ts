import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function sendBulkEmail({
  to,
  subject,
  message,
  link,
}: {
  to: string[];
  subject: string;
  message?: string;
  link?: string;
}) {
  if (!resend) return console.warn("RESEND_API_KEY missing, skipping email");
  if (to.length === 0) return;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const html = `
    <h2>${esc(subject)}</h2>
    ${message ? `<p>${esc(message)}</p>` : ""}
    ${link ? `<p><a href="${appUrl}${link}">View on ForCast</a></p>` : ""}
    <hr/><small>Don't want these emails? <a href="${appUrl}/profile">Turn them off in your profile</a>.</small>`;

  // Resend batch limit is 100 emails per call; one email per recipient keeps addresses private
  for (let i = 0; i < to.length; i += 100) {
    const { error } = await resend.batch.send(
      to.slice(i, i + 100).map((email) => ({
        from: process.env.EMAIL_FROM ?? "ForCast <onboarding@resend.dev>",
        to: email,
        subject,
        html,
      })),
    );
    if (error) console.error("Resend batch failed:", error);
  }
}
