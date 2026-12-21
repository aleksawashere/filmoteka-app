type Props = {
    title: string;
    year: number;
    genre: string;
    watched: boolean;
    onToggle: () => void;
    // ZAHTEV 5: prop canDelete
    onDelete: () => void;
};

export default function MovieCard({ title, year, genre, watched, onToggle, onDelete }: Props) {
    return (
        <div className="rounded-lg border p-4 shadow-sm">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-sm text-gray-500">{genre} • {year}</p>
            {watched && <p className="mt-1 text-sm text-green-700">✓ Odgledano</p>}
            <div className="mt-3 flex gap-2">
                <button onClick={onToggle} className="rounded border px-2 py-1 text-sm">
                    {watched ? "Vrati na listu" : "Odgledano"}
                </button>
                {/* ZAHTEV 5: dugme Obriši samo ako je canDelete */}
                <button onClick={onDelete} className="rounded border border-red-300 px-2 py-1 text-sm text-red-700">
                    Obriši
                </button>
            </div>
        </div>
    );
}
