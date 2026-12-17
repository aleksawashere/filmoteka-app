import { db } from "./index";
import { genres } from "./schema";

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

process.exit(0);
