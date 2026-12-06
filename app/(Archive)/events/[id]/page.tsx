import Image from "next/image";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, MapPin, Utensils } from "lucide-react";
import { getEvent } from "@/drizzle/services/Events";
import { getCurrentUser } from "@/lib/auth/hooks/getCurrentUserInfo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import EventPhotoUploader from "./_components/EventPhotoUploader";
import DeletePhotoButton from "./_components/DeletePhotoButton";
import LocalTime from "./_components/LocalTime";

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [event, user] = await Promise.all([getEvent(id), getCurrentUser()]);
  if (!event) notFound();
  const isAdmin = user?.role === "admin";
  const iso = event.startsAt.toISOString();

  return (
    <div className="container mx-auto max-sm:px-4 py-10 space-y-10">
      <header className="rounded-3xl border border-stone-800 bg-gradient-to-br from-stone-950 to-stone-900 p-8 md:p-12">
        <span className="text-amber-400/70 text-xs tracking-[0.3em] uppercase">★ One night only ★</span>
        <h1 className="mt-3 text-4xl md:text-5xl font-bold uppercase tracking-wide">{event.title}</h1>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-stone-300 text-sm">
          <span className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-amber-400" />
            <LocalTime iso={iso} options={{ weekday: "long", month: "long", day: "numeric" }} />
          </span>
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <LocalTime iso={iso} options={{ hour: "numeric", minute: "2-digit" }} />
          </span>
          {event.location && (
            <span className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" /> {event.location}
            </span>
          )}
          {event.bring && (
            <span className="flex items-center gap-2">
              <Utensils className="w-4 h-4 text-amber-400" /> Bring: {event.bring}
            </span>
          )}
        </div>
        {event.description && (
          <p className="mt-6 max-w-2xl text-stone-400 whitespace-pre-line">{event.description}</p>
        )}
      </header>

      <section className="space-y-6">
        <div className="flex items-center gap-4">
          <span className="text-amber-400/60 text-xs tracking-[0.25em] uppercase">
            The Archive · {event.photos.length} photo{event.photos.length === 1 ? "" : "s"}
          </span>
          <div className="flex-1 h-px bg-stone-800" />
        </div>

        <EventPhotoUploader eventId={event.id} />

        {event.photos.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No photos yet. Be the first to capture the night!
          </p>
        ) : (
          <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {event.photos.map((p) => (
              <li key={p.id} className="group relative aspect-square overflow-hidden rounded-xl bg-stone-900">
                <a href={p.imageUrl} target="_blank" rel="noreferrer">
                  <Image
                    src={p.imageUrl}
                    alt={`Photo by ${p.user.name}`}
                    fill
                    sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </a>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/80 to-transparent p-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={p.user.image ?? undefined} />
                    <AvatarFallback className="text-[10px]">{getInitials(p.user.name)}</AvatarFallback>
                  </Avatar>
                  <span className="truncate text-xs text-white">{p.user.name}</span>
                </div>
                {(isAdmin || p.userId === user?.id) && <DeletePhotoButton photoId={p.id} />}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
