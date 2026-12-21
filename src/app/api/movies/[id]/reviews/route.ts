import { db } from "@/db";
import { movies, reviews, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { ReviewDto } from "@/shared/types";
import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

// pomoćna funkcija: da li film postoji (neispravan id = ne postoji)
async function movieExists(id: string) {
    try {
        const [movie] = await db.select({ id: movies.id }).from(movies).where(eq(movies.id, id));
        return !!movie;
    } catch {
        return false;
    }
}

// GET /api/movies/[id]/reviews – recenzije filma, najnovije prve: 404 / 200
export async function GET(_req: Request, { params }: Params) {
    const { id } = await params;

    if (!(await movieExists(id))) {
        return NextResponse.json({ error: "Film ne postoji" }, { status: 404 });
    }

    const data = await db
        .select({ id: reviews.id, rating: reviews.rating, comment: reviews.comment, author: users.name, createdAt: reviews.createdAt })
        .from(reviews)
        .innerJoin(users, eq(reviews.userId, users.id))
        .where(eq(reviews.movieId, id))
        .orderBy(desc(reviews.createdAt));

    return NextResponse.json(data as unknown as ReviewDto[]);
}

type NewReview = { rating?: unknown; comment?: string };

// POST /api/movies/[id]/reviews – nova recenzija: 401 / 400 / 404 / 201
export async function POST(req: Request, { params }: Params) {
    const { id } = await params;

    const user = await getCurrentUser();
    if (!user) {
        return NextResponse.json({ error: "Niste prijavljeni" }, { status: 401 });
    }

    const { rating, comment } = (await req.json()) as NewReview;
    if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        return NextResponse.json({ error: "Ocena mora biti ceo broj od 1 do 5" }, { status: 400 });
    }

    if (!(await movieExists(id))) {
        return NextResponse.json({ error: "Film ne postoji" }, { status: 404 });
    }

    const [review] = await db
        .insert(reviews)
        .values({ movieId: id, userId: user.sub, rating, comment: comment?.trim() || null })
        .returning();

    return NextResponse.json(review, { status: 201 });
}
