"use client";

import MovieCard from "@/components/MovieCard";
import MovieForm from "@/components/MovieForm";
import { GenreDto, MovieDto } from "@/shared/types";
import { useEffect, useState } from "react";

export default function MoviesClient({ genres }: { genres: GenreDto[] }) {
    const [movies, setMovies] = useState<MovieDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [reload, setReload] = useState(0);

    // ZAHTEV 3: učitati filmove sa /api/movies (useEffect), ponovo kad se promeni reload

    // ZAHTEV 5: funkcije toggleWatched i deleteMovie

    return (
        <>
            <MovieForm genres={genres} onCreated={() => setReload(reload + 1)} />
            {loading ? (
                <p>Učitavanje...</p>
            ) : (
                // ZAHTEV 3: „Nema filmova.” kada je lista prazna
                <div className="grid gap-4 sm:grid-cols-2">
                    {movies.map((m) => (
                        <MovieCard key={m.id} title={m.title} year={m.year} genre={m.genre} />
                    ))}
                </div>
            )}
        </>
    );
}
