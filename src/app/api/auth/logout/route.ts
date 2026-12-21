import { AUTH_COOKIE } from "@/lib/auth";
import { NextResponse } from "next/server";

// POST /api/auth/logout – brišemo kolačić
export async function POST() {
    const res = NextResponse.json({ ok: true });
    res.cookies.set(AUTH_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0, expires: new Date(0) });
    return res;
}
