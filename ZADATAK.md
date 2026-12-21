# Filmoteka – deo 2: interaktivni frontend i CRUD

**Ukupno:** 25 poena (5 zahteva × 5 poena) · **Vreme za rad:** 60 minuta

## Opis aplikacije

Filmoteka radi u Docker-u (Dockerfile i compose su gotovi). Postoje žanrovi i filmovi, ruta `GET/POST /api/movies` i stranica `/filmovi`. Stranica je sada **klijentska**: komponenta `MoviesClient` treba sama da učita filmove i da omogući dodavanje, označavanje filma kao odgledanog i brisanje – bez osvežavanja stranice.

## Projekat

- Projekat je u folderu `filmoteka-app` (grana `deo2`). Sve komande se pokreću iz njega.
- Mesta za dopunu su označena komentarom `ZAHTEV n`. Novi fajlovi se prave na navedenim putanjama.
- Pokretanje: `docker compose up -d --build`, pa `docker compose exec web npm run db:migrate` i `docker compose exec web npm run db:seed` (seed ubacuje 4 žanra i 3 filma).

## Zahtevi

### Zahtev 1 – Šema i migracija (5 poena)

U tabelu `movies` (`src/db/schema.ts`) dodati kolonu `watched` – logička vrednost, podrazumevano `false`, obavezna. Generisati i primeniti migraciju. Ruta `GET /api/movies` uz svaki film vraća i polje `watched`, a tip `MovieDto` (`src/shared/types.ts`) dobija polje `watched: boolean`.

### Zahtev 2 – Izmena i brisanje na backend-u (5 poena)

Napraviti rutu `src/app/api/movies/[id]/route.ts`:

- `PATCH /api/movies/[id]` prima `{ watched }` i menja to polje filma. Ako `watched` nije `true` ili `false`, odgovor je **400** sa `{ error }`. Ako film ne postoji, **404** sa `{ error: "Film ne postoji" }`. Uspešna izmena vraća izmenjen film (**200**).
- `DELETE /api/movies/[id]` briše film i vraća `{ id }` (**200**). Ako film ne postoji – **404** sa `{ error: "Film ne postoji" }`.
- Ako baza javi grešku, odgovor je **500** sa `{ error: "Greška na serveru" }`.

### Zahtev 3 – Učitavanje filmova na frontend-u (5 poena)

U komponenti `MoviesClient` (`src/components/MoviesClient.tsx`) filmove učitati sa `/api/movies` pomoću `useEffect`. Filmovi se ponovo učitavaju svaki put kada se promeni stanje `reload`. Dok traje prvo učitavanje prikazuje se `Učitavanje...`, a ako filmova nema – tekst **Nema filmova.**

### Zahtev 4 – Forma za dodavanje (5 poena)

Komponenta `MovieForm` (`src/components/MovieForm.tsx`) pri slanju forme šalje `POST /api/movies` sa `{ title, year, genreId }` (godina kao broj). Ako odgovor nije uspešan, ispod forme se prikazuje poruka `error` iz odgovora. Ako je uspešan, polja se prazne i poziva se `onCreated()`, pa se lista ponovo učitava.

### Zahtev 5 – Komponenta sa akcijama (5 poena)

Komponenta `MovieCard` dobija props `watched`, `onToggle` i `onDelete`. Ako je film odgledan, prikazuje `✓ Odgledano`. Ima dugme koje glasi **Odgledano** (ili **Vrati na listu** ako je film već odgledan) i poziva `onToggle`, i dugme **Obriši** koje poziva `onDelete`. U `MoviesClient` napisati funkcije `toggleWatched` (PATCH sa suprotnom vrednošću `watched`) i `deleteMovie` (DELETE), koje posle zahteva ponovo učitavaju listu.

## Provera

```bash
curl -i -X PATCH localhost:3000/api/movies/00000000-0000-0000-0000-000000000f01 -H "Content-Type: application/json" -d '{"watched":true}'   # 200
curl -i -X PATCH localhost:3000/api/movies/00000000-0000-0000-0000-000000000f01 -H "Content-Type: application/json" -d '{"watched":"da"}'   # 400
curl -i -X DELETE localhost:3000/api/movies/00000000-0000-0000-0000-000000000f99   # 404
```

U browser-u na `localhost:3000/filmovi`: prazna forma → poruka o grešci; dodat film se pojavi u listi; **Odgledano** → `✓ Odgledano`; **Obriši** → film nestaje.
