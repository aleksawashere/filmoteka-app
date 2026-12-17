import { GenreDto } from "@/app/api/genres/route";
import Link from "next/link";

export default async function Home() {
    const res = await fetch(`${process.env.API_URL}/api/genres`, { cache: "no-store" });
    const genres = (await res.json()) as GenreDto[];

    return (
        <main className="mx-auto max-w-3xl p-6">
            <h1 className="mb-2 text-2xl font-bold">Filmoteka</h1>
            <p className="mb-3 text-gray-600">Žanrovi:</p>
            <ul className="mb-6 flex flex-wrap gap-2">
                {genres.map((g) => (
                    <li key={g.id} className="rounded bg-gray-100 px-3 py-1">{g.name}</li>
                ))}
            </ul>
            <Link href="/filmovi" className="text-indigo-600 hover:underline">Filmovi →</Link>
        </main>
    );
}
