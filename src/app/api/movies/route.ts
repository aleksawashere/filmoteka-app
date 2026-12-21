import { db } from "@/db";
import { genres, movies } from "@/db/schema";
import { AUTH_COOKIE, verifyAuthToken } from "@/lib/auth";
import { MovieDto } from "@/shared/types";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// GET /api/movies – svi filmovi sa imenom žanra, po naslovu
export async function GET() {
    const data: MovieDto[] = await db
        .select({ id: movies.id, title: movies.title, year: movies.year, genre: genres.name, watched: movies.watched, userId: movies.userId })
        .from(movies)
        .innerJoin(genres, eq(movies.genreId, genres.id))
        .orderBy(movies.title);

    return NextResponse.json(data);
}

type NewMovie = { title?: string; year?: number; genreId?: string };

// POST /api/movies – samo prijavljen korisnik: 401 / 400 / 201
export async function POST(req: Request) {
    const token = (await cookies()).get(AUTH_COOKIE)?.value;
    if (!token) {
        return NextResponse.json({ error: "Niste prijavljeni" }, { status: 401 });
    }
    let userId: string;
    try {
        userId = verifyAuthToken(token).sub;
    } catch {
        return NextResponse.json({ error: "Niste prijavljeni" }, { status: 401 });
    }

    const { title, year, genreId } = (await req.json()) as NewMovie;

    if (!title?.trim() || !Number.isInteger(year) || !genreId) {
        return NextResponse.json({ error: "Naslov, godina (ceo broj) i žanr su obavezni" }, { status: 400 });
    }

    const [movie] = await db
        .insert(movies)
        .values({ title: title.trim(), year: year as number, genreId, userId })
        .returning();

    return NextResponse.json(movie, { status: 201 });
}
