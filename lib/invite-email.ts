// Pure (no deps) so the admin form can render a live preview client-side.

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const FONT = "'Oswald','Arial Narrow',Helvetica,Arial,sans-serif";
const BODY = "Helvetica,Arial,sans-serif";
const GOLD = "#e8b04a";

// Google Calendar wants UTC as YYYYMMDDTHHMMSSZ
const gcal = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

export function googleCalendarUrl({
  title,
  startsAt,
  location,
  details,
}: {
  title: string;
  startsAt: Date;
  location?: string | null;
  details?: string;
}) {
  const end = new Date(startsAt.getTime() + 4 * 60 * 60 * 1000); // assume a 4h party
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${gcal(startsAt)}/${gcal(end)}`,
    location: location ?? "",
    details: details ?? "",
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

function act(num: string, name: string, text: string) {
  return `<tr><td style="padding:14px 0;border-bottom:1px dashed #d9dce1;">
    <div style="font-family:${FONT};font-size:11px;letter-spacing:3px;color:${GOLD};text-transform:uppercase;">${num}</div>
    <div style="font-family:${FONT};font-size:20px;font-weight:600;color:#111821;margin:2px 0 4px;">${name}</div>
    <div style="font-family:${BODY};font-size:15px;line-height:1.55;color:#3f4651;">${text}</div>
  </td></tr>`;
}

function stubRow(label: string, value: string) {
  return `<tr>
    <td style="padding:6px 0;font-family:${FONT};font-size:11px;letter-spacing:2.5px;color:#8a909a;text-transform:uppercase;width:90px;vertical-align:top;">${label}</td>
    <td style="padding:6px 0;font-family:${FONT};font-size:17px;color:#ffffff;">${value}</td>
  </tr>`;
}

export function renderInvite({
  title,
  startsAt,
  location,
  bring,
  description,
  url,
  appUrl,
  timeZone,
}: {
  title: string;
  startsAt: Date;
  location?: string | null;
  bring?: string | null;
  description?: string | null;
  url: string;
  appUrl: string;
  /** IANA zone the admin picked the time in, so the email shows their wall-clock time */
  timeZone?: string;
}) {
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    startsAt.toLocaleString("en-US", { ...o, timeZone });
  const day = fmt({ weekday: "long" });
  const date = fmt({ month: "long", day: "numeric", year: "numeric" });
  const time = fmt({ hour: "numeric", minute: "2-digit" });

  const calUrl = googleCalendarUrl({
    title,
    startsAt,
    location,
    details: `${description ? description + "\n\n" : ""}${url}`,
  });

  const note = description
    ? `<p style="margin:0 0 8px;font-family:${BODY};font-size:15px;line-height:1.6;color:#3f4651;white-space:pre-line;">${esc(description)}</p>`
    : "";

  // table layout + inline styles: the only thing Gmail/Outlook render reliably
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;600;700&display=swap" rel="stylesheet">
<title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#eceef1;">
<div style="display:none;max-height:0;overflow:hidden;">One night, after sunset, the old cast back at one table. ${esc(day)} at ${esc(time)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eceef1;padding:32px 12px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;">

    <tr><td align="center" style="background:#111821;padding:32px 24px 36px;">
      <img src="${appUrl}/android-chrome-192x192.png" width="72" height="72" alt="Cast Handasa" style="display:block;border:0;">
      <div style="margin-top:18px;font-family:${FONT};font-size:12px;letter-spacing:5px;color:${GOLD};text-transform:uppercase;">&#9733; Last Man Standing &#9733;</div>
      <h1 style="margin:14px 0 0;font-family:${FONT};font-weight:700;font-size:40px;line-height:1.1;letter-spacing:2px;color:#ffffff;text-transform:uppercase;">${esc(title)}</h1>
      <div style="margin-top:12px;font-family:${FONT};font-size:15px;letter-spacing:2px;color:#c9ccd2;text-transform:uppercase;">${esc(day)} &middot; ${esc(date)}</div>
    </td></tr>
    <tr><td style="height:4px;background:${GOLD};font-size:0;line-height:0;">&nbsp;</td></tr>

    <tr><td style="padding:34px 40px 8px;">
      <p style="margin:0 0 8px;font-family:${BODY};font-size:16px;line-height:1.65;color:#3f4651;">It's been more than a decade for some of us, and nothing is as it seems anymore. New cities, new jobs, new lives. But some things don't change. So for one night, after sunset, let's put the old cast back around one table. No contract, no rehearsals, no director shouting <em>&ldquo;again, from the top!&rdquo;</em> Just us.</p>
      ${note}
    </td></tr>

    <tr><td style="padding:12px 40px 4px;">
      <div style="font-family:${FONT};font-size:12px;letter-spacing:3px;color:#7b818c;text-transform:uppercase;margin-bottom:2px;">The Plan</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${act("Act I", "The Feast", bring ? `Everyone brings something from home. Your part: <strong>${esc(bring)}</strong>.` : "Everyone brings something from home. A family recipe, a tray of dessert, or a happy accident from the kitchen. Side effects may include second helpings.")}
        ${act("Act II", "The Reunion", "From our first steps on that pale blue dot of a stage to the last days of autumn backstage, we all have stories nobody has heard yet. Bring yours. Silence is not allowed.")}
        ${act("Act III", "The Archive", "Take photos straight from the platform. Every shot is saved to the Cast Handasa archive, so this one night stays with us long after the curtain falls.")}
      </table>
    </td></tr>

    <tr><td style="padding:26px 40px 8px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#111821;border-radius:12px;border-left:6px dashed ${GOLD};">
        <tr><td style="padding:20px 24px;">
          <div style="font-family:${FONT};font-size:11px;letter-spacing:4px;color:${GOLD};text-transform:uppercase;margin-bottom:8px;">They Shall Not Pass Without a Dish</div>
          <table role="presentation" cellpadding="0" cellspacing="0">
            ${stubRow("Date", `${esc(day)}, ${esc(date)}`)}
            ${stubRow("Curtain", esc(time))}
            ${location ? stubRow("Venue", esc(location)) : ""}
          </table>
        </td></tr>
      </table>
    </td></tr>

    <tr><td align="center" style="padding:26px 40px 38px;">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:10px;background:#111821;">
        <a href="${url}" style="display:inline-block;padding:15px 34px;font-family:${FONT};font-size:15px;letter-spacing:1.5px;text-transform:uppercase;color:#ffffff;text-decoration:none;">Count Me In &rarr;</a>
      </td></tr></table>
      <div style="margin-top:14px;"><a href="${calUrl}" style="font-family:${FONT};font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:#111821;">+ Add to Google Calendar</a></div>
    </td></tr>

    <tr><td style="padding:22px 40px;border-top:1px solid #eceef1;font-family:${BODY};font-size:12px;line-height:1.6;color:#8a909a;">
      You're receiving this because you're part of the Cast Handasa cast.<br>
      <a href="${appUrl}/profile" style="color:#111821;">Turn off email notifications</a> in your profile.
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;
}
