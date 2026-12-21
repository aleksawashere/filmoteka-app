import * as jwt from "jsonwebtoken";
import { cookies } from "next/headers";

export const AUTH_COOKIE = "auth";
const JWT_SECRET = process.env.JWT_SECRET!;

if (!JWT_SECRET) {
    throw new Error("Missing JWT_SECRET in env");
}

// šta čuvamo u tokenu
export type JwtUserClaims = {
    sub: string; // id korisnika
    email: string;
    name?: string;
};

export function signAuthToken(claims: JwtUserClaims) {
    return jwt.sign(claims, JWT_SECRET, { algorithm: "HS256", expiresIn: "7d" });
}

export function verifyAuthToken(token: string): JwtUserClaims {
    const payload = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload & JwtUserClaims;
    if (!payload || !payload.sub || !payload.email) throw new Error("Invalid token");
    return { sub: payload.sub, email: payload.email, name: payload.name };
}

export function cookieOpts() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
    };
}

// trenutni korisnik iz kolačića – ili null ako nije prijavljen
export async function getCurrentUser(): Promise<JwtUserClaims | null> {
    const token = (await cookies()).get(AUTH_COOKIE)?.value;
    if (!token) return null;
    try {
        return verifyAuthToken(token);
    } catch {
        return null;
    }
}
