"use client";

// rendered client-side so the time shows in the viewer's timezone, not the server's
export default function LocalTime({
  iso,
  options,
}: {
  iso: string;
  options: Intl.DateTimeFormatOptions;
}) {
  return <time dateTime={iso} suppressHydrationWarning>{new Date(iso).toLocaleString("en-US", options)}</time>;
}
