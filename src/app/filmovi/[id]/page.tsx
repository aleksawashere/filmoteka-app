import ReviewForm from "@/components/ReviewForm";
import ReviewItem from "@/components/ReviewItem";
import { getCurrentUser } from "@/lib/auth";
import { MovieDto, ReviewDto } from "@/shared/types";
import Link from "next/link";

export default async function MoviePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const res = await fetch(`${process.env.API_URL}/api/movies/${id}`, { cache: "no-store" });
    if (!res.ok) {
        return <main className="mx-auto max-w-3xl p-6"><p>Film nije pronađen.</p></main>;
    }
    const movie = (await res.json()) as MovieDto;

    const rRes = await fetch(`${process.env.API_URL}/api/movies/${id}/reviews`, { cache: "no-store" });
    const reviews = (await rRes.json()) as ReviewDto[];

    const user = await getCurrentUser();

    return (
        <main className="mx-auto max-w-3xl p-6">
            <Link href="/filmovi" className="text-sm text-indigo-600">← Filmovi</Link>
            <h1 className="mt-2 text-2xl font-bold">{movie.title}</h1>
            <p className="mb-4 text-gray-500">{movie.genre} • {movie.year}</p>

            <h2 className="mb-2 text-xl font-semibold">Recenzije</h2>
            {reviews.length === 0 ? (
                <p className="text-gray-500">Nema recenzija.</p>
            ) : (
                <ul className="flex flex-col gap-2">
                    {reviews.map((r) => (
                        <ReviewItem key={r.id} author={r.author} rating={r.rating} comment={r.comment} />
                    ))}
                </ul>
            )}

            {user ? (
                <ReviewForm movieId={movie.id} />
            ) : (
                <p className="mt-4 text-gray-600">Prijavite se da biste ostavili recenziju.</p>
            )}
        </main>
    );
}
