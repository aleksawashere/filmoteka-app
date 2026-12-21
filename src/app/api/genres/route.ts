import { db } from "@/db";
import { genres } from "@/db/schema";
import { GenreDto } from "@/shared/types";
import { NextResponse } from "next/server";

// GET /api/genres – svi žanrovi, po imenu
export async function GET() {
    const data: GenreDto[] = await db
        .select({ id: genres.id, name: genres.name })
        .from(genres)
        .orderBy(genres.name);

    return NextResponse.json(data);
}
