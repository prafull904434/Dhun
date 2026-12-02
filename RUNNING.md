# Running Dhun locally

```
backend/    Spring Boot 3 + Java 17 REST API  (port 8080)
frontend/   React 18 + Vite + Tailwind         (port 3000)
Dhun/       old uploaded code (kept for reference, not used)
```

## 1. Tools
Java 17, Maven 3.9 and MongoDB 8 were installed as portable copies in `~/tools`.
Add them to your shell (e.g. in `~/.bashrc`):

```bash
export JAVA_HOME=~/tools/jdk-17.0.21.1+2
export PATH=$JAVA_HOME/bin:~/tools/apache-maven-3.9.9/bin:~/tools/mongodb-linux-x86_64-ubuntu2404-8.0.4/bin:~/tools/mongosh-2.3.8-linux-x64/bin:$PATH
# The office network uses a Zscaler proxy; these let Maven and npm trust it.
export MAVEN_OPTS="-Djavax.net.ssl.trustStore=$HOME/tools/truststore.jks -Djavax.net.ssl.trustStorePassword=changeit"
export NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ZscalerRoot0.pem
```

## 2. Start (three terminals)

```bash
# MongoDB
mongod --dbpath ~/tools/mongo-data --bind_ip 127.0.0.1

# Backend - run from the backend folder (it serves ./media)
cd backend && mvn spring-boot:run

# Frontend
cd frontend && npm install && npm run dev
```

Open http://localhost:3000 and sign up. Songs and artists are seeded automatically on startup.

## 3. Adding songs (admins only)
Who is an admin is stored in MongoDB: the `role` field of the user (`"USER"` or `"ADMIN"`).
Every new account is a `USER`. To make someone an admin, change it in the database:

```bash
mongosh dhun --eval 'db.users.updateOne({email: "someone@example.com"}, {$set: {role: "ADMIN"}})'
# take it away again:
mongosh dhun --eval 'db.users.updateOne({email: "someone@example.com"}, {$set: {role: "USER"}})'
# see everyone's role:
mongosh dhun --eval 'db.users.find({}, {email: 1, role: 1, _id: 0})'
```

It works at once - no restart, no new login. The JWT only says who the user is; `JwtAuthFilter`
reads the role from the database on every request. (Refresh the browser page to see the menu change.)

1. Log in as an admin.
2. An **Add Songs** item appears in the sidebar. Choose an audio file (MP3/M4A/OGG/WAV, max 20 MB),
   an optional cover (JPG/PNG/WEBP, max 5 MB), fill in title and artist, and press **Add song**.
3. The song is saved in `backend/media/` and every user can search and play it right away.
   New artists are created automatically.

Normal users never see the page, and the API answers **403** for `/api/admin/**` unless the user's role in the database is ADMIN.

Built-in catalog: only `1.mp3` came with the old code; songs 2–20 point to demo tracks online
(blocked on the office network). Replace them by uploading, or copy files named `2.mp3` ... `20.mp3`
into `backend/media/audio/` and restart.

## 3b. Search fallback (iTunes)
If a search finds no song in Dhun, the backend asks the public **iTunes Search API** (no key needed)
and the Search page shows **"From iTunes"** with 30-second previews. They can be played (and used with
Riyaz mode) but not liked or added to playlists, because they are not stored in Dhun.
The office Zscaler network blocks iTunes, so there the page says online search could not be reached;
it works on a normal network. `DHUN_EXTERNAL_API` changes the API address.

## 4. Settings (environment variables)
| Variable | Default | Used for |
|---|---|---|
| `MONGODB_URI` | `mongodb://localhost:27017/dhun` | database |
| `DHUN_JWT_SECRET` | dev-only value | **set your own in any real deployment** |
| `DHUN_CORS_ORIGINS` | `http://localhost:3000` | allowed frontend origin |
| `DHUN_EXTERNAL_API` | `https://itunes.apple.com` | public music API for search fallback |
| `VITE_API_URL` (frontend) | `http://localhost:8080` | API address |

## 5. API endpoints added beyond the main README table
- `GET /api/songs/trending` – most played songs (cached with `@Cacheable`, refreshed every 10 min)
- `GET /api/users/recent` – recently played songs
- `GET /api/playlists/{id}` – one playlist with its songs
- `GET /api/artists`, `GET /api/artists/{id}`, `GET /api/artists/favorites`,
  `POST|DELETE /api/artists/{id}/favorite` – artists and favorite artists
- `POST /api/admin/songs` (multipart: title, artist, album?, duration?, audio, cover?),
  `GET /api/admin/songs`, `DELETE /api/admin/songs/{id}` – admin only
- `GET /api/search?q=` also returns `externalSongs` and `externalAvailable`
- `GET /api/memories`, `GET /api/memories/song/{songId}`, `POST /api/memories/song/{songId}`,
  `DELETE /api/memories/{id}` – Song Memories (owner-only, 403 for other users)

## 6. What makes Dhun different
- **Riyaz Mode** (player, slider icon): play at 0.5x–1.25x without changing pitch
  (`audio.preservesPitch`), and loop one part A → B. Built only in the frontend (`PlayerContext`).
- **Song Memories** (player, feather icon + Memories page): write what a song reminds you of.
  A dot on the feather shows you already have a memory with the song that is playing.
