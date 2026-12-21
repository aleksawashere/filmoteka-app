import { db } from "@/db";
import { genres, movies } from "@/db/schema";
import { MovieDto } from "@/shared/types";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

// GET /api/movies – svi filmovi sa imenom žanra, po naslovu
export async function GET() {
    const data: MovieDto[] = await db
        .select({ id: movies.id, title: movies.title, year: movies.year, genre: genres.name, watched: movies.watched }) // ZAHTEV 1: vratiti i userId
        .from(movies)
        .innerJoin(genres, eq(movies.genreId, genres.id))
        .orderBy(movies.title);

    return NextResponse.json(data);
}

type NewMovie = { title?: string; year?: number; genreId?: string };

// POST /api/movies – nov film: 400 ako podaci nisu ispravni, 201 sa novim filmom
export async function POST(req: Request) {
    // ZAHTEV 2: samo prijavljen korisnik (401 „Niste prijavljeni”), a film dobija userId

    const { title, year, genreId } = (await req.json()) as NewMovie;

    if (!title?.trim() || !Number.isInteger(year) || !genreId) {
        return NextResponse.json({ error: "Naslov, godina (ceo broj) i žanr su obavezni" }, { status: 400 });
    }

    const [movie] = await db
        .insert(movies)
        .values({ title: title.trim(), year: year as number, genreId })
        .returning();

    return NextResponse.json(movie, { status: 201 });
}
