import db from "../db";
import { notification, user, userProfile } from "../schema";
import { eq, and, desc, sql, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";
import { after } from "next/server";
import { sendBulkEmail } from "@/lib/email";

export async function createNotification({
  userId,
  type,
  title,
  message,
  link,
}: {
  userId: string;
  type: "new_actor" | "new_play" | "admin_push" | "event_invite";
  title: string;
  message?: string;
  link?: string;
}) {
  const [n] = await db
    .insert(notification)
    .values({ id: nanoid(), userId, type, title, message, link })
    .returning();
  return n;
}

export async function notifyAllActors({
  type,
  title,
  message,
  link,
  userIds,
  html,
}: {
  type: "new_actor" | "new_play" | "admin_push" | "event_invite";
  title: string;
  message?: string;
  link?: string;
  /** limit to these users; omitted/empty = all actors */
  userIds?: string[];
  /** custom email body; default template when omitted */
  html?: string;
}) {
  const isActor = eq(user.completedProfile, true);
  const actors = await db
    .select({
      id: user.id,
      email: user.email,
      emailOn: userProfile.emailNotifications,
    })
    .from(user)
    .leftJoin(userProfile, eq(userProfile.userId, user.id))
    .where(userIds?.length ? and(isActor, inArray(user.id, userIds)) : isActor);

  if (actors.length === 0) return 0;

  const values = actors.map((a) => ({
    id: nanoid(),
    userId: a.id,
    type,
    title,
    message: message ?? null,
    link: link ?? null,
    read: false as const,
    createdAt: new Date(),
  }));

  await db.insert(notification).values(values);

  // runs after the response so email never slows down or fails the action
  after(() =>
    sendBulkEmail({
      to: actors.filter((a) => a.emailOn !== false).map((a) => a.email),
      type,
      subject: title,
      message,
      link,
      html,
    }).catch(console.error),
  );
  return actors.length;
}

export async function getNotifications(userId: string, limit = 20, offset = 0) {
  return await db
    .select()
    .from(notification)
    .where(eq(notification.userId, userId))
    .orderBy(desc(notification.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getUnreadCount(userId: string) {
  const [row] = await db
    .select({ count: sql<number>`count(*)` })
    .from(notification)
    .where(
      and(eq(notification.userId, userId), eq(notification.read, false)),
    );
  return row?.count ?? 0;
}

export async function markAsRead(notificationId: string) {
  await db
    .update(notification)
    .set({ read: true })
    .where(eq(notification.id, notificationId));
}

export async function markAllAsRead(userId: string) {
  await db
    .update(notification)
    .set({ read: true })
    .where(
      and(eq(notification.userId, userId), eq(notification.read, false)),
    );
}
