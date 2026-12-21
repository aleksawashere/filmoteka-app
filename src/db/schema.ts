import { boolean, integer, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

// žanrovi
export const genres = pgTable("genres", {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 100 }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
});

// filmovi – svaki film pripada jednom žanru
export const movies = pgTable("movies", {
    id: uuid().primaryKey().defaultRandom(),
    title: varchar({ length: 200 }).notNull(),
    year: integer().notNull(),
    genreId: uuid("genre_id").references(() => genres.id).notNull(),
    watched: boolean().default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
});
