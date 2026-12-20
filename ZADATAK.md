# Filmoteka

**Ukupno:** 25 poena (5 zahteva × 5 poena) · **Vreme za rad:** 60 minuta

## Opis aplikacije

Filmoteka je delimično gotova Next.js aplikacija sa PostgreSQL bazom, koja radi u Docker-u. Trenutno radi deo sa **žanrovima**: postoji tabela `genres` (sa migracijom i početnim podacima), ruta `GET /api/genres` i početna stranica, koja prikazuje žanrove i link ka stranici sa filmovima.

Vaš zadatak je da aplikaciji dodate **filmove**: da je pokrenete u Docker-u, napravite tabelu za filmove, rutu koja ih vraća i upisuje, i stranicu koja ih prikazuje.

## Projekat

- Projekat je u folderu `filmoteka-app`. To je root aplikacije – sve komande se pokreću iz njega.
- Mesta za dopunu su u fajlovima označena komentarom `ZAHTEV n`. Novi fajlovi se prave na putanjama navedenim u zahtevima.
- Imena (projekat, image, kontejneri, baza) su već zadata u fajlovima i ne menjaju se.
- Korisnik, lozinka i ime baze su u `env/database.env`, a adresa baze i adresa servera (`API_URL`) u `env/web.env`.

## Zahtevi

### Zahtev 1 – Dockerfile (5 poena)

Dopuniti `Dockerfile` (posle `WORKDIR /app`) tako da image sadrži sve pakete aplikacije i da kontejner pokreće razvojni server.

- U image se prvo kopiraju samo `package.json` i `package-lock.json` i instaliraju paketi, a tek zatim ostatak projekta – da se paketi ne instaliraju ponovo kada se promeni samo kod.
- Dokumentovati da aplikacija radi na portu **3000**.
- Kontejner pokreće npm skriptu `dev`. Komandu napisati u obliku niza.

Image se pravi pod imenom `filmoteka-web`.

### Zahtev 2 – compose.yaml (5 poena)

Dopuniti `compose.yaml` tako da se aplikacija i baza pokreću zajedno.

- Servis `web` koristi promenljive iz `./env/web.env` i povezan je na mrežu `filmoteka-mreza`. Kod projekta se mapira u `/app`, a `/app/node_modules` i `/app/.next` ostaju iz image-a (anonimni volumeni). Servis se pokreće tek kada je baza **zdrava**, a ne samo pokrenuta.
- Servis `database` koristi promenljive iz `./env/database.env` i povezan je na istu mrežu. Podaci se čuvaju u imenovanom volumenu `filmoteka-pgdata` (folder sa podacima Postgres-a je `/var/lib/postgresql/data`). Zdravlje baze se proverava alatom `pg_isready` za korisnika `student` i bazu `filmoteka` – na svakih 10 sekundi, sa vremenskim ograničenjem od 5 sekundi i najviše 5 pokušaja. Bazi se port ne otvara.
- Na dnu fajla deklarisati mrežu sa eksplicitnim imenom `filmoteka-mreza` i volumen `filmoteka-pgdata`.

### Zahtev 3 – Šema i migracija (5 poena)

U `src/db/schema.ts` dodati tabelu `movies`. Svaki film pripada jednom žanru.

| Polje u kodu | Kolona u bazi | Tip i pravila |
|---|---|---|
| `id` | `id` | uuid, primarni ključ, generiše se automatski |
| `title` | `title` | tekst do 200 znakova, obavezan |
| `year` | `year` | ceo broj, obavezan |
| `genreId` | `genre_id` | uuid, spoljni ključ ka `genres.id`, obavezan |
| `createdAt` | `created_at` | datum i vreme, podrazumevano trenutno vreme |

Za novu tabelu generisati i primeniti migraciju. Migracija se pokreće **u kontejneru aplikacije**.

### Zahtev 4 – Ruta na backend-u i frontend-u (5 poena)

**Backend** – u `src/app/api/movies/route.ts`:

- `GET /api/movies` vraća sve filmove kao JSON niz, sortiran po naslovu. Svaki element ima polja `id`, `title`, `year` i `genre`, gde je `genre` **ime** žanra.
- `POST /api/movies` prima `{ title, year, genreId }` i upisuje nov film. Ako je naslov prazan, godina nije ceo broj ili žanr nije zadat, odgovor je **400**. Uspešan upis vraća **201** sa novim filmom.

**Frontend** – stranica `/filmovi` (`src/app/filmovi/page.tsx`) učitava filmove sa `GET /api/movies` i prikazuje ih. Adresa servera se uzima iz promenljive `API_URL`, a podaci se ne keširaju.

### Zahtev 5 – Komponenta i props (5 poena)

Napraviti komponentu `MovieCard` (`src/components/MovieCard.tsx`) koja prima props `title`, `year` i `genre`. Komponenta prikazuje naslov filma i, ispod njega, red u obliku `<žanr> • <godina>` (npr. `Drama • 1994`).

Stranica `/filmovi` prikazuje svaki film ovom komponentom.

## Pokretanje i podaci za proveru

- Aplikacija se pokreće Docker Compose-om iz root-a aplikacije. Posle prvog pokretanja u kontejneru aplikacije izvršiti npm skripte `db:migrate` i `db:seed` – one pripremaju postojeći deo (žanrove). Posle zahteva 3 skripta `db:migrate` se pokreće ponovo.
- Posle zahteva 4 dodati bar dva filma:

```bash
curl -X POST localhost:3000/api/movies -H "Content-Type: application/json" -d '{"title":"Matrix","year":1999,"genreId":"00000000-0000-0000-0000-000000000d03"}'
curl -X POST localhost:3000/api/movies -H "Content-Type: application/json" -d '{"title":"Iskupljenje u Šošenku","year":1994,"genreId":"00000000-0000-0000-0000-000000000d01"}'
```

Id-jevi žanrova: Drama `…0d01`, Komedija `…0d02`, Naučna fantastika `…0d03`, Animirani `…0d04`.

## Ocenjivanje

U trenutku provere aplikacija mora da radi u Docker-u: oba kontejnera pokrenuta, baza zdrava. Provera se pokreće iz root-a aplikacije:

```bash
chmod +x provera.sh
sudo ./provera.sh <username>
```

Skripta za svaki zahtev ispisuje ostvareni deo (`1.00 / 1.00` = svih 5 poena).
