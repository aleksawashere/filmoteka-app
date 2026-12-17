import { db } from "@/db";
import { genres } from "@/db/schema";
import { NextResponse } from "next/server";

export interface GenreDto {
    id: string;
    name: string;
}

// GET /api/genres – svi žanrovi, po imenu
export async function GET() {
    const data: GenreDto[] = await db
        .select({ id: genres.id, name: genres.name })
        .from(genres)
        .orderBy(genres.name);

    return NextResponse.json(data);
}
