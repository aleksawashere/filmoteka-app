import { db } from "./index";
import { genres, movies } from "./schema";

const GENRE_IDS = {
    DRAMA: "00000000-0000-0000-0000-000000000d01",
    KOMEDIJA: "00000000-0000-0000-0000-000000000d02",
    SF: "00000000-0000-0000-0000-000000000d03",
    ANIMIRANI: "00000000-0000-0000-0000-000000000d04",
} as const;

await db.insert(genres).values([
    { id: GENRE_IDS.DRAMA, name: "Drama" },
    { id: GENRE_IDS.KOMEDIJA, name: "Komedija" },
    { id: GENRE_IDS.SF, name: "Naučna fantastika" },
    { id: GENRE_IDS.ANIMIRANI, name: "Animirani" },
]).onConflictDoNothing();

await db.insert(movies).values([
    { id: "00000000-0000-0000-0000-000000000f01", title: "Matrix", year: 1999, genreId: GENRE_IDS.SF },
    { id: "00000000-0000-0000-0000-000000000f02", title: "Kum", year: 1972, genreId: GENRE_IDS.DRAMA },
    { id: "00000000-0000-0000-0000-000000000f03", title: "Shrek", year: 2001, genreId: GENRE_IDS.ANIMIRANI },
]).onConflictDoNothing();

process.exit(0);
