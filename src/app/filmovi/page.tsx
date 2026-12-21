import MoviesClient from "@/components/MoviesClient";
import { GenreDto } from "@/shared/types";

export default async function FilmoviPage() {
    const res = await fetch(`${process.env.API_URL}/api/genres`, { cache: "no-store" });
    const genres = (await res.json()) as GenreDto[];

    return (
        <main className="mx-auto max-w-3xl p-6">
            <h1 className="mb-4 text-2xl font-bold">Filmovi</h1>
            <MoviesClient genres={genres} />
        </main>
    );
}
