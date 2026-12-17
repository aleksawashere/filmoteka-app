import { pgTable, timestamp, uuid, varchar } from "drizzle-orm/pg-core";

// žanrovi – postoje u pripremi
export const genres = pgTable("genres", {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 100 }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
});

// ZAHTEV 3: tabela movies
