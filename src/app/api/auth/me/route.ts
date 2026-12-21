import { getCurrentUser } from "@/lib/auth";
import { NextResponse } from "next/server";

// GET /api/auth/me – ko je prijavljen (ili null)
export async function GET() {
    const user = await getCurrentUser();
    return NextResponse.json({ user: user ? { id: user.sub, email: user.email, name: user.name } : null });
}
