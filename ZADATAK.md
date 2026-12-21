# Simulacija P3 – Filmoteka: recenzije

**Ukupno:** 25 poena – Docker **5**, Next.js **15**, Git **5** · **Vreme za rad:** 60 minuta

U tekstu `<username>` zamenite svojim korisničkim imenom: dva slova i osam cifara, npr. `pg20220043`.

## Opis aplikacije

Filmoteka je Next.js aplikacija sa PostgreSQL bazom. Već radi sledeće: žanrovi, filmovi (dodavanje, odgledano, brisanje), registracija i prijava (JWT u kolačiću `auth`, `src/lib/auth.ts` sa `getCurrentUser()`) i stranica `/filmovi`. Ruta `GET /api/movies/[id]` vraća jedan film, a tip `ReviewDto` već postoji u `src/shared/types.ts`.

Vaš zadatak:
- da aplikaciju pokrenete u Docker-u;
- da dodate **recenzije filmova**: prijavljen korisnik ocenjuje film od 1 do 5 i ostavlja komentar;
- da rad predate Git-om.

## Početak (Git)

1. Klonirajte repozitorijum, granu `simulacija`:
   `git clone -b simulacija https://github.com/aleksawashere/filmoteka-app.git`
2. Pre bilo kakve izmene napravite granu **`<username>-resenje`** i sve radite na njoj.
3. Na svom GitHub nalogu napravite **prazan javni** repozitorijum **`simulacija-<username>`**.

## Zahtevi

### Docker (5 poena)

**Zahtev 1 – Dockerfile (1 poen).** Dopuniti `Dockerfile`: prvo se kopiraju `package.json` i `package-lock.json` i instaliraju paketi, a zatim ostatak projekta. Port 3000. Kontejner pokreće `npm run dev` (oblik niza).

**Zahtev 2 – compose.yaml (3 poena).** Napisati `compose.yaml`:

- ime projekta: `<username>-filmoteka`.
- servis **`web`**:
  - image `<username>-web`, koji se pravi iz `Dockerfile`-a;
  - kontejner `<username>-app`;
  - promenljive iz `./env/web.env`;
  - port 3000 → 3000;
  - kod projekta mapiran u `/app`, a `/app/node_modules` i `/app/.next` ostaju iz image-a;
  - pokreće se tek kada je baza **zdrava**.
- servis **`database`**:
  - `postgres:17`;
  - kontejner `<username>-baza`;
  - promenljive iz `./env/database.env`;
  - podaci u imenovanom volumenu `<username>-pgdata` (`/var/lib/postgresql/data`);
  - healthcheck sa `pg_isready -U student -d filmoteka`.
- oba servisa su na mreži sa eksplicitnim imenom `<username>-mreza`.

U `env/web.env`, u `DATABASE_URL`, adresu baze zameniti imenom kontejnera baze.

**Zahtev 3 – Pokretanje (1 poen).** Aplikacija je pokrenuta Docker Compose-om, migracije i seed su izvršeni (`npm run db:migrate`, `npm run db:seed` u kontejneru `web`). U trenutku provere oba kontejnera rade i `localhost:3000` odgovara.

> Ako aplikacija nije pokrenuta u trenutku provere, zahtevi 4–8 se ne mogu proveriti i nose 0 poena.

### Next.js (15 poena)

**Zahtev 4 – Šema i migracija (3 poena).** U `src/db/schema.ts` dodati tabelu `reviews`:

| Kolona | Tip i pravila |
|---|---|
| `id` | uuid, primarni ključ, generiše baza |
| `movieId` (`movie_id`) | uuid, obavezan, spoljni ključ ka `movies` |
| `userId` (`user_id`) | uuid, obavezan, spoljni ključ ka `users` |
| `rating` | ceo broj, obavezan |
| `comment` | tekst do 500 znakova, **nije obavezan** |
| `createdAt` (`created_at`) | datum i vreme, podrazumevano trenutno vreme |

Generisati i primeniti migraciju.

**Zahtev 5 – GET recenzija (3 poena).** `GET /api/movies/[id]/reviews` (`src/app/api/movies/[id]/reviews/route.ts`) vraća niz recenzija filma, sa poljima `id`, `rating`, `comment`, `author` (ime korisnika koji je ostavio recenziju) i `createdAt`. Najnovije recenzije su prve. Ako film ne postoji, odgovor je **404** sa `{ error: "Film ne postoji" }`.

**Zahtev 6 – POST recenzije (3 poena).** `POST /api/movies/[id]/reviews` prima `{ rating, comment }`. Provere idu ovim redom:

1. Ako korisnik nije prijavljen → **401** `{ error: "Niste prijavljeni" }`.
2. Ako `rating` nije ceo broj od 1 do 5 → **400** `{ error: "Ocena mora biti ceo broj od 1 do 5" }`.
3. Ako film ne postoji → **404** `{ error: "Film ne postoji" }`.
4. Inače se recenzija upisuje sa id-jem prijavljenog korisnika → **201** sa novom recenzijom.

**Zahtev 7 – Stranica filma (3 poena).** Stranica `/filmovi/[id]` (`src/app/filmovi/[id]/page.tsx`) učitava film sa `GET /api/movies/[id]` i njegove recenzije sa `GET /api/movies/[id]/reviews`. Adresa servera je u `API_URL`, a podaci se ne keširaju.

- Ako film ne postoji, stranica prikazuje **Film nije pronađen.**
- Inače prikazuje naslov, žanr i godinu, naslov **Recenzije** i listu recenzija.
- Ako recenzija nema, prikazuje **Nema recenzija.**

**Zahtev 8 – Komponente (3 poena).**

- `RatingStars` (`src/components/RatingStars.tsx`) prima prop `rating` i prikazuje onoliko `★` kolika je ocena, a do 5 dopunjava sa `☆` (npr. za 4: `★★★★☆`).
- `ReviewItem` (`src/components/ReviewItem.tsx`) prima `author`, `rating` i `comment` i prikazuje ime autora, ocenu preko `RatingStars` i komentar (ako postoji). Stranica filma prikazuje svaku recenziju ovom komponentom.
- `ReviewForm` (`src/components/ReviewForm.tsx`) je klijentska komponenta. Prima `movieId` i ima izbor ocene (1–5), polje za komentar i dugme **Ostavi recenziju**. Šalje POST iz zahteva 6. Ako odgovor nije uspešan, prikazuje poruku `error`. Ako je uspešan, prazni komentar i osvežava stranicu (`router.refresh()`).
- Stranica prikazuje `ReviewForm` samo prijavljenom korisniku. Ostalima prikazuje tekst **Prijavite se da biste ostavili recenziju.**

### Git (5 poena)

**Zahtev 9 – Grana i commit-i (2 poena).**
- Sav rad je na grani `<username>-resenje` (1 poen).
- Grana ima **bar 3 commit-a** posle grane `simulacija` (1 poen).

**Zahtev 10 – Remote i push (3 poena).**
- Remote `origin` pokazuje na vaš repozitorijum `simulacija-<username>` (1 poen). Profesorov repo može ostati kao drugi remote.
- Grana `<username>-resenje` je push-ovana, tako da je poslednji commit isti lokalno i na GitHub-u (2 poena).

## Ocenjivanje

U trenutku provere aplikacija mora da radi u Docker-u. Provera se pokreće iz root-a aplikacije:

```bash
chmod +x checkit-sim.sh
sudo ./checkit-sim.sh <username>
```

Skripta ispisuje poene po zahtevu i po oblasti (Docker / Next.js / Git) i pravi ZIP sa dokazima.
