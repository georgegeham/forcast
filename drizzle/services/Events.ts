import db from "../db";
import { event, eventPhoto } from "../schema";
import { desc, eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function createEvent(data: Omit<typeof event.$inferInsert, "id">) {
  const [e] = await db
    .insert(event)
    .values({ id: nanoid(), ...data })
    .returning();
  return e;
}

export async function getEvents() {
  return db
    .select({
      id: event.id,
      title: event.title,
      startsAt: event.startsAt,
      location: event.location,
      photoCount: sql<number>`(select count(*)::int from ${eventPhoto} where ${eventPhoto.eventId} = ${event.id})`,
    })
    .from(event)
    .orderBy(desc(event.startsAt));
}

export async function getEvent(id: string) {
  return db.query.event.findFirst({
    where: eq(event.id, id),
    with: {
      photos: {
        orderBy: desc(eventPhoto.createdAt),
        with: { user: { columns: { id: true, name: true, image: true } } },
      },
    },
  });
}

export async function addEventPhotos(
  eventId: string,
  userId: string,
  urls: string[],
) {
  if (!urls.length) return;
  await db
    .insert(eventPhoto)
    .values(urls.map((imageUrl) => ({ id: nanoid(), eventId, userId, imageUrl })));
}

export async function getEventPhoto(id: string) {
  return db.query.eventPhoto.findFirst({ where: eq(eventPhoto.id, id) });
}

export async function deleteEventPhoto(id: string) {
  await db.delete(eventPhoto).where(eq(eventPhoto.id, id));
}
