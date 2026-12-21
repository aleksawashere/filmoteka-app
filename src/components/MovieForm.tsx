"use client";

import { GenreDto } from "@/shared/types";
import { SyntheticEvent, useState } from "react";

type Props = {
    genres: GenreDto[];
    onCreated: () => void;
};

export default function MovieForm({ genres, onCreated }: Props) {
    const [title, setTitle] = useState("");
    const [year, setYear] = useState("");
    const [genreId, setGenreId] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setError("");

        const res = await fetch("/api/movies", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, year: Number(year), genreId }),
        });

        if (!res.ok) {
            const data = await res.json();
            setError(data.error);
            return;
        }

        setTitle("");
        setYear("");
        setGenreId("");
        onCreated();
    };

    return (
        <form onSubmit={handleSubmit} className="mb-6 flex flex-wrap items-end gap-2">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Naslov" className="rounded border px-2 py-1" />
            <input value={year} onChange={(e) => setYear(e.target.value)} placeholder="Godina" className="w-24 rounded border px-2 py-1" />
            <select value={genreId} onChange={(e) => setGenreId(e.target.value)} className="rounded border px-2 py-1">
                <option value="">Žanr</option>
                {genres.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                ))}
            </select>
            <button type="submit" className="rounded bg-indigo-600 px-3 py-1 text-white">Dodaj</button>
            {error && <p className="w-full text-sm text-red-600">{error}</p>}
        </form>
    );
}
