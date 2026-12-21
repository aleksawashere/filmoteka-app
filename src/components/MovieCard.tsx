type Props = {
    title: string;
    year: number;
    genre: string;
    // ZAHTEV 5: props watched, onToggle i onDelete
};

export default function MovieCard({ title, year, genre }: Props) {
    return (
        <div className="rounded-lg border p-4 shadow-sm">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-sm text-gray-500">{genre} • {year}</p>
            {/* ZAHTEV 5: oznaka „✓ Odgledano” i dugmad */}
        </div>
    );
}
