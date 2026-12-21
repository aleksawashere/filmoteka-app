// oblici podataka koje vraćaju rute – koriste ih i stranice i komponente
export type GenreDto = {
    id: string;
    name: string;
};

export type MovieDto = {
    id: string;
    title: string;
    year: number;
    genre: string;
    // ZAHTEV 1: polje watched
};
