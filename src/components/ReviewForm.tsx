"use client";

import { useRouter } from "next/navigation";
import { SyntheticEvent, useState } from "react";

export default function ReviewForm({ movieId }: { movieId: string }) {
    const router = useRouter();
    const [rating, setRating] = useState("5");
    const [comment, setComment] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setError("");

        const res = await fetch(`/api/movies/${movieId}/reviews`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rating: Number(rating), comment }),
        });

        if (!res.ok) {
            const data = await res.json();
            setError(data.error);
            return;
        }

        setComment("");
        router.refresh();
    };

    return (
        <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap items-center gap-2">
            <select value={rating} onChange={(e) => setRating(e.target.value)} className="rounded border px-2 py-1">
                {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n}</option>
                ))}
            </select>
            <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Komentar" className="flex-1 rounded border px-2 py-1" />
            <button type="submit" className="rounded bg-indigo-600 px-3 py-1 text-white">Ostavi recenziju</button>
            {error && <p className="w-full text-sm text-red-600">{error}</p>}
        </form>
    );
}
