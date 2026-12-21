#!/usr/bin/env bash
set -u

# Simulacija P3 – Filmoteka: recenzije (Docker 5, Next.js 15, Git 5)
# Pokretanje iz root direktorijuma projekta (filmoteka-app):
#   chmod +x checkit-sim.sh
#   sudo ./checkit-sim.sh pg20220043

if [[ $# -ne 1 ]]; then
  echo "Upotreba: sudo $0 <username>"
  exit 1
fi

U="$(printf '%s' "$1" | tr '[:upper:]' '[:lower:]')"
if ! [[ "$U" =~ ^[a-z]{2}[0-9]{8}$ ]]; then
  echo "[GREŠKA] Username mora biti u formatu dve slovne oznake i osam cifara. Primer: pg20220043"
  exit 1
fi

IMG="${U}-web"; APP="${U}-app"; DB="${U}-baza"; NET="${U}-mreza"; VOL="${U}-pgdata"; PROJECT="${U}-filmoteka"
BRANCH="${U}-resenje"; BASE="simulacija"
BASE_URL="http://localhost:3000"
SUMMARY="sumarna-provera-sim-${U}.txt"
ZIP_FILE="dokazi-simulacija-${U}.zip"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
JAR="$TMP/cookie.txt"
G="git -c safe.directory=*"

declare -a P M N
M=(0 1 3 1 3 3 3 3 3 2 3)
NAMES=("" "Dockerfile" "compose.yaml" "Aplikacija radi" "Šema reviews" "GET recenzija" "POST recenzije" "Stranica filma" "Komponente" "Grana i commit-i" "Remote i push")
for i in {1..10}; do P[$i]="0.00"; N[$i]=""; done

add(){ python3 -c "print(f'{float($1)+float($2):.2f}')"; }
setp(){ P[$1]="$(add "$2" 0)"; N[$1]="$3"; }
running(){ [[ "$(docker inspect -f '{{.State.Running}}' "$1" 2>/dev/null || true)" == "true" ]]; }
psql_q(){ docker exec "$DB" psql -U student -d filmoteka -tAc "$1" 2>/dev/null | tr -d '\r'; }
code_of(){ curl -s -o "$TMP/body" -w '%{http_code}' --max-time 15 "$@" 2>/dev/null || echo 000; }

echo "SIMULACIJA – PROVERA – $U"
echo "Direktorijum: $(pwd)"

# 1 Dockerfile --------------------------------------------------------
S=0
if [[ -f Dockerfile ]]; then
  OK=true
  grep -Eqi '^\s*FROM\s+node:24-alpine' Dockerfile || OK=false
  grep -Eqi '^\s*WORKDIR\s+/app' Dockerfile || OK=false
  grep -Eqi '^\s*COPY\s+.*package(\*|-lock)?\.json' Dockerfile || OK=false
  grep -Eqi '^\s*RUN\s+npm\s+(install|ci)' Dockerfile || OK=false
  grep -Eqi '^\s*COPY\s+\.\s+\.' Dockerfile || OK=false
  grep -Eqi '^\s*EXPOSE\s+3000' Dockerfile || OK=false
  grep -Eqi '^\s*CMD\s*\[\s*"npm"\s*,\s*"run"\s*,\s*"dev"\s*\]' Dockerfile || OK=false
  # paketi pre koda: prvi COPY sa package mora biti pre COPY . .
  L1=$(grep -nEi '^\s*COPY\s+.*package' Dockerfile | head -1 | cut -d: -f1); L2=$(grep -nEi '^\s*COPY\s+\.\s+\.' Dockerfile | head -1 | cut -d: -f1)
  [[ -n "$L1" && -n "$L2" && "$L1" -lt "$L2" ]] || OK=false
  $OK && S=1
fi
setp 1 "$(add $S 0)" "Dockerfile: node:24-alpine, /app, paketi pa kod, EXPOSE 3000, CMD niz."

# 2 compose.yaml -------------------------------------------------------
S=0; CJ="$TMP/c.json"
if [[ -f compose.yaml ]] && docker compose config --format json > "$CJ" 2>/dev/null; then
  S=$(python3 - "$CJ" "$U" <<'PY'
import json,sys
d=json.load(open(sys.argv[1])); u=sys.argv[2]; s=0.0
sv=d.get('services',{}); w=sv.get('web',{}); db=sv.get('database',{})
if d.get('name')==f'{u}-filmoteka': s+=0.5
if w.get('container_name')==f'{u}-app' and db.get('container_name')==f'{u}-baza': s+=0.5
if w.get('image')==f'{u}-web' and w.get('build'): s+=0.25
if any(str(p.get('published'))=='3000' and str(p.get('target'))=='3000' for p in w.get('ports',[])): s+=0.25
raw=open('compose.yaml',encoding='utf-8').read()
if 'env/web.env' in raw and 'env/database.env' in raw and 'env_file' in raw: s+=0.25
nets=d.get('networks',{})
named=[k for k,v in nets.items() if isinstance(v,dict) and v.get('name')==f'{u}-mreza']
if named and all(named[0] in (x.get('networks') or {}) for x in (w,db)): s+=0.5
def tgt(x): return {str(v.get('target')):v for v in x.get('volumes',[])}
wt=tgt(w); dt=tgt(db); vs=0
if '/app' in wt and wt['/app'].get('type')=='bind': vs+=1
if '/app/node_modules' in wt: vs+=1
if '/app/.next' in wt: vs+=1
if '/var/lib/postgresql/data' in dt and dt['/var/lib/postgresql/data'].get('source')==f'{u}-pgdata': vs+=1
s+=0.125*vs
hc=' '.join(map(str,(db.get('healthcheck') or {}).get('test',[])))
dep=(w.get('depends_on') or {}).get('database',{})
if 'pg_isready' in hc and isinstance(dep,dict) and dep.get('condition')=='service_healthy': s+=0.25
print(f'{s:.2f}')
PY
)
fi
setp 2 "$S" "Ime projekta, kontejneri, image, port, env fajlovi, mreža, volumeni, healthcheck."

# 3 Aplikacija radi (gate) ---------------------------------------------
GATE=true
running "$APP" || GATE=false
running "$DB" || GATE=false
[[ "$(code_of $BASE_URL/api/genres)" == 200 ]] || GATE=false
if $GATE; then setp 3 1.00 "Kontejneri rade, aplikacija odgovara."; else setp 3 0.00 "Aplikacija nije pokrenuta ($APP / $DB / localhost:3000)."; fi

if $GATE; then
  # priprema: test korisnik, film bez recenzija, dve recenzije za Matrix
  EMAIL="checkit-${U}@test.rs"
  c=$(code_of -c "$JAR" -X POST "$BASE_URL/api/auth/register" -H 'Content-Type: application/json' -d "{\"name\":\"Provera ${U}\",\"email\":\"$EMAIL\",\"password\":\"Provera123\"}")
  [[ "$c" == 201 || "$c" == 200 ]] || code_of -c "$JAR" -X POST "$BASE_URL/api/auth/login" -H 'Content-Type: application/json' -d "{\"email\":\"$EMAIL\",\"password\":\"Provera123\"}" >/dev/null
  UID_=$(curl -s -b "$JAR" "$BASE_URL/api/auth/me" | python3 -c "import json,sys;print((json.load(sys.stdin).get('user') or {}).get('id',''))" 2>/dev/null)
  MATRIX="00000000-0000-0000-0000-000000000f01"
  NEWM=$(curl -s -b "$JAR" -X POST "$BASE_URL/api/movies" -H 'Content-Type: application/json' -d '{"title":"Provera bez recenzija","year":2024,"genreId":"00000000-0000-0000-0000-000000000d01"}' | python3 -c "import json,sys;print(json.load(sys.stdin).get('id',''))" 2>/dev/null)
  psql_q "INSERT INTO reviews (id, movie_id, user_id, rating, comment, created_at) VALUES ('00000000-0000-0000-0000-0000000000a1','$MATRIX','$UID_',4,'Stara recenzija','2026-01-01'),('00000000-0000-0000-0000-0000000000a2','$MATRIX','$UID_',2,'Nova recenzija','2026-02-01') ON CONFLICT (id) DO NOTHING;" >/dev/null

  # 4 Šema -------------------------------------------------------------
  S=0
  COLS=$(psql_q "SELECT column_name||':'||data_type||':'||is_nullable||':'||coalesce(character_maximum_length::text,'') FROM information_schema.columns WHERE table_name='reviews';")
  grep -q '^movie_id:uuid:NO' <<<"$COLS" && S=$(add $S 0.5)
  grep -q '^user_id:uuid:NO' <<<"$COLS" && S=$(add $S 0.5)
  grep -q '^rating:integer:NO' <<<"$COLS" && S=$(add $S 0.5)
  grep -q '^comment:character varying:YES:500' <<<"$COLS" && S=$(add $S 0.5)
  FK=$(psql_q "SELECT ccu.table_name FROM information_schema.table_constraints tc JOIN information_schema.constraint_column_usage ccu ON tc.constraint_name=ccu.constraint_name WHERE tc.table_name='reviews' AND tc.constraint_type='FOREIGN KEY';")
  grep -qx movies <<<"$FK" && S=$(add $S 0.5)
  grep -qx users <<<"$FK" && S=$(add $S 0.5)
  setp 4 "$S" "Kolone movie_id, user_id, rating, comment(500) i spoljni ključevi."

  # 5 GET --------------------------------------------------------------
  S=0
  c=$(code_of "$BASE_URL/api/movies/$MATRIX/reviews")
  if [[ "$c" == 200 ]]; then
    S=$(add $S 1)
    R=$(python3 - "$TMP/body" "$U" <<'PY'
import json,sys
try: d=json.load(open(sys.argv[1]))
except Exception: print("0 0"); sys.exit()
ids=[x.get('id') for x in d if isinstance(x,dict)]
a=1 if any(x.get('author')==f'Provera {sys.argv[2]}' and x.get('rating') in (2,4) for x in d if isinstance(x,dict)) else 0
o=1 if ('00000000-0000-0000-0000-0000000000a2' in ids and '00000000-0000-0000-0000-0000000000a1' in ids and ids.index('00000000-0000-0000-0000-0000000000a2')<ids.index('00000000-0000-0000-0000-0000000000a1')) else 0
print(a,o)
PY
)
    [[ "${R%% *}" == 1 ]] && S=$(add $S 0.75)
    [[ "${R##* }" == 1 ]] && S=$(add $S 0.5)
  fi
  [[ "$(code_of "$BASE_URL/api/movies/00000000-0000-0000-0000-000000000fff/reviews")" == 404 ]] && S=$(add $S 0.75)
  setp 5 "$S" "200 sa autorom (ime korisnika), najnovije prve, 404 za nepostojeći film."

  # 6 POST -------------------------------------------------------------
  S=0
  J='Content-Type: application/json'
  [[ "$(code_of -X POST "$BASE_URL/api/movies/$MATRIX/reviews" -H "$J" -d '{"rating":5}')" == 401 ]] && S=$(add $S 0.75)
  B1=$(code_of -b "$JAR" -X POST "$BASE_URL/api/movies/$MATRIX/reviews" -H "$J" -d '{"rating":7}')
  B2=$(code_of -b "$JAR" -X POST "$BASE_URL/api/movies/$MATRIX/reviews" -H "$J" -d '{"rating":"5"}')
  [[ "$B1" == 400 && "$B2" == 400 ]] && S=$(add $S 0.75)
  [[ "$(code_of -b "$JAR" -X POST "$BASE_URL/api/movies/00000000-0000-0000-0000-000000000fff/reviews" -H "$J" -d '{"rating":3}')" == 404 ]] && S=$(add $S 0.5)
  BEFORE=$(psql_q "SELECT count(*) FROM reviews WHERE user_id='$UID_' AND comment='Provera POST';")
  c=$(code_of -b "$JAR" -X POST "$BASE_URL/api/movies/$MATRIX/reviews" -H "$J" -d '{"rating":3,"comment":"Provera POST"}')
  AFTER=$(psql_q "SELECT count(*) FROM reviews WHERE user_id='$UID_' AND comment='Provera POST' AND rating=3;")
  [[ "$c" == 201 ]] && S=$(add $S 0.5)
  [[ -n "$AFTER" && -n "$BEFORE" && "$AFTER" -gt "$BEFORE" ]] && S=$(add $S 0.5)
  setp 6 "$S" "401 bez prijave, 400 za ocenu van 1–5, 404 za nepostojeći film, 201 i upis sa user_id."

  # 7 Stranica ---------------------------------------------------------
  S=0
  [[ "$(code_of "$BASE_URL/filmovi/$MATRIX")" == 200 ]] && grep -q 'Matrix' "$TMP/body" && S=$(add $S 0.75)
  grep -q "Provera ${U}" "$TMP/body" && S=$(add $S 0.75)
  if [[ -n "$NEWM" ]]; then code_of "$BASE_URL/filmovi/$NEWM" >/dev/null; grep -q 'Nema recenzija.' "$TMP/body" && S=$(add $S 0.75); fi
  code_of "$BASE_URL/filmovi/00000000-0000-0000-0000-000000000fff" >/dev/null; grep -q 'Film nije pronađen.' "$TMP/body" && S=$(add $S 0.75)
  setp 7 "$S" "Naslov i recenzije filma, „Nema recenzija.”, „Film nije pronađen.”."

  # 8 Komponente -------------------------------------------------------
  S=0
  code_of "$BASE_URL/filmovi/$MATRIX" >/dev/null
  grep -q '★★★★☆' "$TMP/body" && grep -q '★★☆☆☆' "$TMP/body" && S=$(add $S 1)
  grep -q 'Prijavite se da biste ostavili recenziju.' "$TMP/body" && ! grep -q 'Ostavi recenziju<' "$TMP/body" && S=$(add $S 0.5)
  code_of -b "$JAR" "$BASE_URL/filmovi/$MATRIX" >/dev/null
  grep -q 'Ostavi recenziju' "$TMP/body" && S=$(add $S 0.5)
  F="src/components/ReviewForm.tsx"
  [[ -f "$F" ]] && grep -q '"use client"' "$F" && grep -q 'useState' "$F" && grep -Eq 'fetch\(' "$F" && S=$(add $S 1)
  setp 8 "$S" "RatingStars (★/☆), forma samo za prijavljene, klijentska ReviewForm."

  psql_q "DELETE FROM reviews WHERE user_id='$UID_';" >/dev/null
  [[ -n "$NEWM" ]] && psql_q "DELETE FROM movies WHERE id='$NEWM';" >/dev/null
else
  for i in 4 5 6 7 8; do setp $i 0.00 "Aplikacija nije pokrenuta pre provere."; done
fi

# 9 Git: grana i commit-i -------------------------------------------------
S=0
CUR=$($G rev-parse --abbrev-ref HEAD 2>/dev/null)
[[ "$CUR" == "$BRANCH" ]] && S=$(add $S 1)
BASEREF=""
for r in "$BASE" "upstream/$BASE" "origin/$BASE"; do $G rev-parse -q --verify "$r" >/dev/null 2>&1 && { BASEREF="$r"; break; }; done
if [[ -n "$BASEREF" ]]; then
  CNT=$($G rev-list --count "$BASEREF..$BRANCH" 2>/dev/null || echo 0)
  [[ "$CNT" -ge 3 ]] && S=$(add $S 1)
fi
setp 9 "$S" "Trenutna grana $BRANCH i bar 3 commit-a posle grane $BASE."

# 10 Git: remote i push ----------------------------------------------------
S=0
OURL=$($G remote get-url origin 2>/dev/null || true)
[[ "$OURL" =~ simulacija-${U}(\.git)?/?$ ]] && S=$(add $S 1)
LOCAL=$($G rev-parse "$BRANCH" 2>/dev/null || true)
REMOTE=$(GIT_TERMINAL_PROMPT=0 timeout 20 $G ls-remote origin "refs/heads/$BRANCH" 2>/dev/null | cut -f1)
[[ -n "$LOCAL" && "$LOCAL" == "$REMOTE" ]] && S=$(add $S 2)
setp 10 "$S" "origin = vaš repo simulacija-$U; grana push-ovana (isti commit lokalno i na GitHub-u)."

# Izveštaj ----------------------------------------------------------------
TOTAL=0; DOCK=0; NEXT=0; GIT=0
for i in {1..10}; do TOTAL=$(add $TOTAL ${P[$i]}); done
for i in 1 2 3; do DOCK=$(add $DOCK ${P[$i]}); done
for i in 4 5 6 7 8; do NEXT=$(add $NEXT ${P[$i]}); done
for i in 9 10; do GIT=$(add $GIT ${P[$i]}); done
{
  echo "============================================================"
  echo "SUMARNA PROVERA – SIMULACIJA – $U"
  echo "============================================================"
  for i in {1..10}; do printf 'Zahtev %2d (%s): %s / %d.00 - %s\n' "$i" "${NAMES[$i]}" "${P[$i]}" "${M[$i]}" "${N[$i]}"; done
  echo "------------------------------------------------------------"
  echo "Docker:  $DOCK / 5.00"
  echo "Next.js: $NEXT / 15.00"
  echo "Git:     $GIT / 5.00"
  echo "UKUPNO:  $TOTAL / 25.00"
  echo "============================================================"
} | tee "$SUMMARY"

if command -v zip >/dev/null 2>&1; then
  rm -f "$ZIP_FILE"
  zip -q "$ZIP_FILE" Dockerfile compose.yaml env/*.env "$SUMMARY" src/db/schema.ts 2>/dev/null
  zip -qr "$ZIP_FILE" "src/app/api/movies/[id]/reviews" "src/app/filmovi/[id]" src/components 2>/dev/null
  echo "[OK] Kreiran ZIP fajl: $ZIP_FILE"
else
  echo "[UPOZORENJE] zip nije instaliran (sudo apt install zip) – ZIP sa dokazima nije napravljen."
fi
