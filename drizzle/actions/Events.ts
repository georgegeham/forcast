"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { getCurrentUser } from "@/lib/auth/hooks/getCurrentUserInfo";
import { uploadPlayImage } from "@/lib/supabase/actions/upload-play-image";
import { supabaseAdmin } from "@/lib/supabase/storage";
import { notifyAllActors } from "@/drizzle/services/Notifications";
import { renderInvite } from "@/lib/invite-email";
import {
  createEvent,
  addEventPhotos,
  getEvent,
  getEventPhoto,
  deleteEventPhoto,
} from "@/drizzle/services/Events";

const MAX_PHOTO_BYTES = 15 * 1024 * 1024;

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};

export async function createEventAction(formData: FormData) {
  try {
    await requireAdmin();
    const title = str(formData, "title");
    const startsAtRaw = str(formData, "startsAt"); // ISO string from the client
    const startsAt = startsAtRaw ? new Date(startsAtRaw) : null;
    if (!title || !startsAt || isNaN(startsAt.getTime()))
      return { error: true, message: "Title and a valid date are required" };

    const e = await createEvent({
      title,
      startsAt,
      location: str(formData, "location"),
      bring: str(formData, "bring"),
      description: str(formData, "description"),
    });

    let invited = 0;
    if (formData.get("sendInvite") === "on") {
      const link = `/events/${e.id}`;
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
      invited = await notifyAllActors({
        type: "event_invite",
        title: `You're invited: ${title}`,
        message: "No lines, no rehearsals. Just the whole cast and one long table. Bring a dish!",
        link,
        html: renderInvite({
          ...e,
          url: `${appUrl}${link}`,
          appUrl,
          timeZone: str(formData, "timeZone") ?? undefined,
        }),
      });
    }

    revalidatePath("/events");
    return {
      error: false,
      id: e.id,
      message: invited
        ? `Event created, invitation sent to ${invited} actor${invited === 1 ? "" : "s"}`
        : "Event created",
    };
  } catch (err) {
    return {
      error: true,
      message: err instanceof Error ? err.message : "Failed to create event",
    };
  }
}

export async function addEventPhotosAction(eventId: string, formData: FormData) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error("Unauthorized");
    if (!(await getEvent(eventId))) throw new Error("Event not found");

    const files = formData.getAll("images").filter((f): f is File => f instanceof File);
    if (!files.length) throw new Error("No photos selected");
    for (const f of files) {
      if (!f.type.startsWith("image/")) throw new Error(`${f.name} is not an image`);
      if (f.size > MAX_PHOTO_BYTES) throw new Error(`${f.name} is larger than 15MB`);
    }

    const urls: string[] = [];
    for (const f of files) urls.push(await uploadPlayImage(f, `events/${eventId}`));
    await addEventPhotos(eventId, user.id, urls);

    revalidatePath(`/events/${eventId}`);
    revalidatePath("/events");
    return { error: false, message: `${urls.length} photo${urls.length === 1 ? "" : "s"} added` };
  } catch (err) {
    return {
      error: true,
      message: err instanceof Error ? err.message : "Failed to upload photos",
    };
  }
}

export async function deleteEventPhotoAction(photoId: string) {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error("Unauthorized");
    const photo = await getEventPhoto(photoId);
    if (!photo) throw new Error("Photo not found");
    if (photo.userId !== user.id && user.role !== "admin") throw new Error("Forbidden");

    const path = decodeURIComponent(new URL(photo.imageUrl).pathname).split(
      "/public/plays/",
    )[1];
    if (path) {
      const { error } = await supabaseAdmin.storage.from("plays").remove([path]);
      if (error) throw new Error(error.message);
    }
    await deleteEventPhoto(photoId);

    revalidatePath(`/events/${photo.eventId}`);
    revalidatePath("/events");
    return { error: false, message: "Photo deleted" };
  } catch (err) {
    return {
      error: true,
      message: err instanceof Error ? err.message : "Failed to delete photo",
    };
  }
}
