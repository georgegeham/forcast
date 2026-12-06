import Link from "next/link";
import { CalendarDays, MapPin, Images, PartyPopper } from "lucide-react";
import { getEvents } from "@/drizzle/services/Events";
import { getCurrentUser } from "@/lib/auth/hooks/getCurrentUserInfo";
import LocalTime from "./[id]/_components/LocalTime";

const EventsPage = async () => {
  const [events, user] = await Promise.all([getEvents(), getCurrentUser()]);

  return (
    <div className="container mx-auto max-sm:px-4 py-10">
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-amber-400/60 text-xs tracking-[0.25em] uppercase">Off stage</span>
          <h1 className="text-3xl font-bold tracking-tight">Events</h1>
        </div>
        {user?.role === "admin" && (
          <Link href="/admin/events" className="text-sm text-amber-400 hover:underline">
            + New event
          </Link>
        )}
      </div>

      {events.length === 0 ? (
        <p className="text-muted-foreground">No events yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <li key={e.id}>
              <Link
                href={`/events/${e.id}`}
                className="block h-full rounded-2xl border border-stone-800 bg-stone-950 p-6 hover:border-amber-400/50 transition-colors"
              >
                <PartyPopper className="w-6 h-6 text-amber-400 mb-4" />
                <h2 className="text-xl font-semibold mb-3">{e.title}</h2>
                <div className="space-y-1.5 text-sm text-stone-400">
                  <p className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4" />
                    <LocalTime iso={e.startsAt.toISOString()} options={{ weekday: "short", month: "short", day: "numeric", year: "numeric" }} />
                  </p>
                  {e.location && (
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" /> {e.location}
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <Images className="w-4 h-4" /> {e.photoCount} photo{e.photoCount === 1 ? "" : "s"}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default EventsPage;
