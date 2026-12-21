import { db } from "@/db";
import { movies } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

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

// DELETE /api/movies/[id] – briše film: 404 / 200
export async function DELETE(_req: Request, { params }: Params) {
    const { id } = await params;

    // ZAHTEV 3: 401 ako korisnik nije prijavljen, 403 „Nije vaš film” ako film nije njegov

    try {
        const [deleted] = await db
            .delete(movies)
            .where(eq(movies.id, id))
            .returning({ id: movies.id });

        if (!deleted) {
            return NextResponse.json({ error: "Film ne postoji" }, { status: 404 });
        }
        return NextResponse.json(deleted);
    } catch {
        return NextResponse.json({ error: "Greška na serveru" }, { status: 500 });
    }
}
