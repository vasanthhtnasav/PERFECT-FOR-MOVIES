# Perfect for Movies

React + Spring Boot + MongoDB movie app.

**Features:** login, browse and search, watchlist, favourites, tracking (watching / watched), ratings and reviews, top rated list.

## What you need
- Java 17 or newer, and Maven
- Node.js 20.19 or newer
- MongoDB (installed on your computer, or Docker)

## Run it
1. Start MongoDB. With Docker: `docker compose up -d`
2. Start the backend:

       cd backend
       mvn spring-boot:run

3. Open a second terminal and start the frontend:

       cd frontend
       npm install
       npm run dev

4. Open http://localhost:5173 and create an account.

## Run everything with Docker
    docker compose --profile app up -d --build
Then open http://localhost:5173.

## CI/CD
`.github/workflows/ci-cd.yml` builds and tests the backend and frontend, then runs the whole app in a browser.
On `main`, it also publishes Docker images to GitHub Container Registry.

## Settings (all optional)
| Variable | Meaning |
|---|---|
| `MONGODB_URI` | Database address. Default `mongodb://localhost:27017/perfectmovies` |
| `JWT_SECRET` | 32+ random characters. Without it, everyone is logged out when the backend restarts |
| `CORS_ORIGINS` | Addresses allowed to call the backend |
| `VITE_API_URL` | Backend address used by the frontend. Default `http://localhost:8080` |

Never commit real passwords or secrets. This repository is public.

## Posters and trailers
The starter list in `backend/src/main/resources/movies.json` has no posters or trailer links.
Fill in `poster`, `backdrops` and `trailerLink` (a YouTube address) with your own.
The file is loaded only when the `movies` collection is empty, so drop that collection after editing.
If your database already has a `movies` collection, the app uses it.

## Tests
`cd backend && mvn verify` (MongoDB must be running). GitHub Actions runs this on every push.
