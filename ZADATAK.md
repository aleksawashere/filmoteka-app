# Filmoteka – deo 3: dopuna autentifikacije

**Ukupno:** 25 poena (5 zahteva × 5 poena) · **Vreme za rad:** 60 minuta

## Opis aplikacije

Filmoteka iz drugog dela (dodavanje, odgledano, brisanje) sada ima i korisnike. Registracija i prijava su gotove: rute `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout` i `GET /api/auth/me`, stranice `/login` i `/register`. Posle prijave server postavlja kolačić `auth` sa JWT tokenom. U `src/lib/auth.ts` su `AUTH_COOKIE`, `verifyAuthToken(token)` i `getCurrentUser()`, koji vraća podatke iz tokena (`sub` = id korisnika, `name`, `email`) ili `null`.

Vaš zadatak je da zaštitite dodavanje i brisanje filmova: film može da doda samo prijavljen korisnik, a obrisati ga može samo onaj ko ga je dodao.

## Projekat

- Projekat je u folderu `filmoteka-app` (grana `deo3`). Sve komande se pokreću iz njega.
- Mesta za dopunu su označena komentarom `ZAHTEV n`.
- U `package.json` su dodati paketi `bcrypt` i `jsonwebtoken`, pa se image pravi ponovo: `docker compose up -d --build`. Zatim se pokreću `docker compose exec web npm run db:migrate` i `docker compose exec web npm run db:seed`.
- `JWT_SECRET` je u `env/web.env`.

## Zahtevi

### Zahtev 1 – Šema i migracija (5 poena)

U tabelu `movies` dodati kolonu `userId` (u bazi `user_id`), tipa `uuid`, koja je spoljni ključ ka tabeli `users`. Kolona **nije obavezna**, jer filmovi iz seed-a nemaju vlasnika. Primeniti migraciju. `GET /api/movies` uz svaki film vraća i `userId`, a tip `MovieDto` dobija polje `userId: string | null`.

### Zahtev 2 – Dodavanje samo za prijavljene (5 poena)

`POST /api/movies` čita token iz kolačića `auth`. Ako kolačića nema ili token nije ispravan, odgovor je **401** sa `{ error: "Niste prijavljeni" }` – pre bilo kakve druge provere. Inače se film upisuje sa `userId` prijavljenog korisnika (`sub` iz tokena).

### Zahtev 3 – Brisanje samo za vlasnika (5 poena)

`DELETE /api/movies/[id]`:

- nije prijavljen → **401** `{ error: "Niste prijavljeni" }`
- film ne postoji → **404** `{ error: "Film ne postoji" }`
- film nije dodao prijavljeni korisnik → **403** `{ error: "Nije vaš film" }`
- inače se film briše → **200** `{ id }`

### Zahtev 4 – Forma samo za prijavljene (5 poena)

Stranica `/filmovi` čita trenutnog korisnika pomoću `getCurrentUser()` i prosleđuje ga komponenti `MoviesClient` kao prop `user` (`{ id, name }` ili `null`). `MoviesClient` prikazuje formu za dodavanje samo prijavljenom korisniku. Neprijavljenom umesto forme prikazuje tekst **Prijavite se da biste dodali film.**, gde je „Prijavite se” link ka `/login`.

### Zahtev 5 – Dugme Obriši samo za vlasnika (5 poena)

`MovieCard` dobija prop `canDelete: boolean` i dugme **Obriši** prikazuje samo kada je `true`. `MoviesClient` prosleđuje `canDelete` koje je `true` samo za filmove prijavljenog korisnika (`m.userId === user.id`).

## Provera

```bash
curl -i -X POST localhost:3000/api/movies -H "Content-Type: application/json" -d '{"title":"X","year":2000,"genreId":"00000000-0000-0000-0000-000000000d01"}'   # 401
curl -i -c ana.txt -X POST localhost:3000/api/auth/register -H "Content-Type: application/json" -d '{"name":"Ana","email":"ana@fon.rs","password":"ana123"}'   # 201 + kolačić
curl -i -b ana.txt -X POST localhost:3000/api/movies -H "Content-Type: application/json" -d '{"title":"Inception","year":2010,"genreId":"00000000-0000-0000-0000-000000000d03"}'   # 201, userId = Ana
curl -i -b ana.txt -X DELETE localhost:3000/api/movies/00000000-0000-0000-0000-000000000f01   # 403 (film iz seed-a)
```
