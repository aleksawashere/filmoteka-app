import { boolean, integer, pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

// korisnici
export const users = pgTable("users", {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 100 }).notNull(),
    email: varchar({ length: 255 }).notNull().unique(),
    passHash: varchar("pass_hash", { length: 255 }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
});

// žanrovi
export const genres = pgTable("genres", {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 100 }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
});

// filmovi – svaki film pripada jednom žanru; userId = ko je dodao film
export const movies = pgTable("movies", {
    id: uuid().primaryKey().defaultRandom(),
    title: varchar({ length: 200 }).notNull(),
    year: integer().notNull(),
    genreId: uuid("genre_id").references(() => genres.id).notNull(),
    watched: boolean().default(false).notNull(),
    userId: uuid("user_id").references(() => users.id),
    createdAt: timestamp("created_at").defaultNow(),
});

// recenzije – korisnik ocenjuje film (1–5) i ostavlja komentar
export const reviews = pgTable("reviews", {
    id: uuid().primaryKey().defaultRandom(),
    movieId: uuid("movie_id").references(() => movies.id).notNull(),
    userId: uuid("user_id").references(() => users.id).notNull(),
    rating: integer().notNull(),
    comment: varchar({ length: 500 }),
    createdAt: timestamp("created_at").defaultNow(),
});
