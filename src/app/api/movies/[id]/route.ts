import { db } from "@/db";
import { genres, movies } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

// GET /api/movies/[id] – jedan film sa imenom žanra: 404 / 200
export async function GET(_req: Request, { params }: Params) {
    const { id } = await params;
    try {
        const [movie] = await db
            .select({ id: movies.id, title: movies.title, year: movies.year, genre: genres.name, watched: movies.watched, userId: movies.userId })
            .from(movies)
            .innerJoin(genres, eq(movies.genreId, genres.id))
            .where(eq(movies.id, id));

        if (!movie) {
            return NextResponse.json({ error: "Film ne postoji" }, { status: 404 });
        }
        return NextResponse.json(movie);
    } catch {
        return NextResponse.json({ error: "Film ne postoji" }, { status: 404 });
    }
}

// PATCH /api/movies/[id] – menja polje watched: 400 / 404 / 200
export async function PATCH(req: Request, { params }: Params) {
    const { id } = await params;
    const { watched } = (await req.json()) as { watched?: unknown };

    if (typeof watched !== "boolean") {
        return NextResponse.json({ error: "Polje watched mora biti true ili false" }, { status: 400 });
    }

    try {
        const [movie] = await db
            .update(movies)
            .set({ watched })
            .where(eq(movies.id, id))
            .returning();

        if (!movie) {
            return NextResponse.json({ error: "Film ne postoji" }, { status: 404 });
        }
        return NextResponse.json(movie);
    } catch {
        return NextResponse.json({ error: "Greška na serveru" }, { status: 500 });
    }
}

// DELETE /api/movies/[id] – briše samo vlasnik: 401 / 404 / 403 / 200
export async function DELETE(_req: Request, { params }: Params) {
    const { id } = await params;

    const user = await getCurrentUser();
    if (!user) {
        return NextResponse.json({ error: "Niste prijavljeni" }, { status: 401 });
    }

    try {
        const [movie] = await db.select().from(movies).where(eq(movies.id, id));
        if (!movie) {
            return NextResponse.json({ error: "Film ne postoji" }, { status: 404 });
        }
        if (movie.userId !== user.sub) {
            return NextResponse.json({ error: "Nije vaš film" }, { status: 403 });
        }

        await db.delete(movies).where(eq(movies.id, id));
        return NextResponse.json({ id });
    } catch {
        return NextResponse.json({ error: "Greška na serveru" }, { status: 500 });
    }
}
