import LogoutButton from "@/components/LogoutButton";
import MoviesClient from "@/components/MoviesClient";
import { getCurrentUser } from "@/lib/auth";
import { CurrentUser, GenreDto } from "@/shared/types";
import Link from "next/link";

export default async function FilmoviPage() {
    const res = await fetch(`${process.env.API_URL}/api/genres`, { cache: "no-store" });
    const genres = (await res.json()) as GenreDto[];

    const claims = await getCurrentUser();
    const user: CurrentUser | null = claims ? { id: claims.sub, name: claims.name } : null;

    return (
        <main className="mx-auto max-w-3xl p-6">
            <div className="mb-4 flex items-center justify-between">
                <h1 className="text-2xl font-bold">Filmovi</h1>
                {user ? (
                    <p className="text-sm">Prijavljeni ste kao {user.name} • <LogoutButton /></p>
                ) : (
                    <Link href="/login" className="text-sm text-indigo-600">Prijava</Link>
                )}
            </div>
            <MoviesClient genres={genres} user={user} />
        </main>
    );
}
