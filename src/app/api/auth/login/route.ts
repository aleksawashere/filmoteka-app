import { db } from "@/db";
import { users } from "@/db/schema";
import { AUTH_COOKIE, cookieOpts, signAuthToken } from "@/lib/auth";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

type Body = { email?: string; password?: string };

// POST /api/auth/login – provera lozinke + kolačić sa tokenom
export async function POST(req: Request) {
    const { email, password } = (await req.json()) as Body;

    if (!email || !password) {
        return NextResponse.json({ error: "Pogrešan email ili lozinka" }, { status: 401 });
    }

    const [u] = await db.select().from(users).where(eq(users.email, email));
    if (!u || !(await bcrypt.compare(password, u.passHash))) {
        return NextResponse.json({ error: "Pogrešan email ili lozinka" }, { status: 401 });
    }

    const token = signAuthToken({ sub: u.id, email: u.email, name: u.name });
    const res = NextResponse.json({ id: u.id, email: u.email, name: u.name });
    res.cookies.set(AUTH_COOKIE, token, cookieOpts());
    return res;
}
