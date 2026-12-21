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
    watched: boolean;
    // ZAHTEV 1: polje userId
};

export type CurrentUser = {
    id: string;
    name?: string;
};
