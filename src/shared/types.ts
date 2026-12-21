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
    userId: string | null;
};

export type CurrentUser = {
    id: string;
    name?: string;
};

export type ReviewDto = {
    id: string;
    rating: number;
    comment: string | null;
    author: string;
    createdAt: string;
};
