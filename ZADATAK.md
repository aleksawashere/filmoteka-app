# Filmoteka – primer iz lekcija K05–K09

U folderu `filmoteka-app` je delimično gotova aplikacija. Radi deo sa **žanrovima**: tabela `genres` (sa migracijom i seed-om), ruta `GET /api/genres` i početna stranica. Mesta za dopunu su označena komentarom `ZAHTEV n`. Imena (image, kontejneri, mreža, volumen, baza) su već zadata u fajlovima i ne menjaju se.

## Pokretanje

Posle zahteva 1 i 2, iz root-a aplikacije:

```bash
docker compose up -d --build
docker compose exec web npm run db:migrate
docker compose exec web npm run db:seed
```

Posle zahteva 3 migracija se ponovo pokreće istom komandom (`docker compose exec web npm run db:migrate`).

## Zahtevi

| # | Zahtev |
|---|---|
| 1 | **Dockerfile** – U `Dockerfile` posle `WORKDIR /app` dopuniti: kopiranje `package.json` i `package-lock.json`, instalaciju paketa (`npm install`), kopiranje ostatka projekta, port **3000** (`EXPOSE`) i pokretanje razvojnog servera `npm run dev` (oblik niza). Paketi se instaliraju **pre** kopiranja ostatka projekta. Image se zove `filmoteka-web`. |
| 2 | **compose.yaml** – Dopuniti `compose.yaml`. Servis `web`: env fajl `./env/web.env`, mreža `filmoteka-mreza`, volumeni `.:/app`, `/app/node_modules` i `/app/.next`, pokretanje tek kada je baza zdrava (`service_healthy`). Servis `database`: env fajl `./env/database.env`, mreža `filmoteka-mreza`, imenovani volumen `filmoteka-pgdata` na `/var/lib/postgresql/data`, healthcheck `pg_isready -U student -d filmoteka` (interval 10s, timeout 5s, retries 5). Na dnu deklarisati mrežu sa eksplicitnim imenom `filmoteka-mreza` i volumen `filmoteka-pgdata`. Bazi se port ne otvara. |
| 3 | **Šema i migracija** – U `src/db/schema.ts` napraviti tabelu `movies`: `id` (uuid, primarni ključ, automatski), `title` (do 200 znakova, obavezno), `year` (ceo broj, obavezno), `genreId` – kolona `genre_id` (uuid, spoljni ključ ka `genres.id`, obavezno), `createdAt` – kolona `created_at` (podrazumevano trenutno vreme). Migraciju generisati i primeniti **u kontejneru aplikacije**. |
| 4 | **Ruta na backend-u i frontend-u** – U `src/app/api/movies/route.ts`: `GET /api/movies` vraća JSON niz `{ id, title, year, genre }` (`genre` je ime žanra), sortiran po naslovu; `POST /api/movies` prima `{ title, year, genreId }` – prazan naslov, godina koja nije ceo broj ili bez žanra daju **400**, a uspeh **201** sa novim filmom. Stranica `/filmovi` (`src/app/filmovi/page.tsx`) učitava filmove sa `GET /api/movies` (adresa iz `API_URL`, `cache: "no-store"`) i prikazuje ih. |
| 5 | **Komponenta i props** – Napraviti komponentu `src/components/MovieCard.tsx` sa props `title`, `year` i `genre`, koja prikazuje naslov i red `<žanr> • <godina>` (npr. `Drama • 1994`). Stranica `/filmovi` prikazuje svaki film ovom komponentom. |

## Podaci za proveru

Posle zahteva 4 dodati bar dva filma:

```bash
curl -X POST localhost:3000/api/movies -H "Content-Type: application/json" -d '{"title":"Matrix","year":1999,"genreId":"00000000-0000-0000-0000-000000000d03"}'
curl -X POST localhost:3000/api/movies -H "Content-Type: application/json" -d '{"title":"Iskupljenje u Šošenku","year":1994,"genreId":"00000000-0000-0000-0000-000000000d01"}'
```

Id-jevi žanrova: Drama `…0d01`, Komedija `…0d02`, Naučna fantastika `…0d03`, Animirani `…0d04`.

## Provera

Aplikacija mora da radi u Docker-u u trenutku provere (`docker compose ps` – oba kontejnera rade, baza `healthy`). Iz root-a aplikacije:

```bash
chmod +x provera.sh
sudo ./provera.sh <username>
```
