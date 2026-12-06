import { pgTable, text, timestamp, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth-schema";

export const event = pgTable("event", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  startsAt: timestamp("starts_at").notNull(),
  location: text("location"),
  bring: text("bring"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const eventPhoto = pgTable(
  "event_photo",
  {
    id: text("id").primaryKey(),
    eventId: text("event_id")
      .notNull()
      .references(() => event.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    imageUrl: text("image_url").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("event_photo_event_id_idx").on(table.eventId)],
);

export const eventRelations = relations(event, ({ many }) => ({
  photos: many(eventPhoto),
}));

export const eventPhotoRelations = relations(eventPhoto, ({ one }) => ({
  event: one(event, { fields: [eventPhoto.eventId], references: [event.id] }),
  user: one(user, { fields: [eventPhoto.userId], references: [user.id] }),
}));
