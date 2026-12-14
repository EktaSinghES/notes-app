# Notes app

A simple Node.js (Express) + MongoDB web app: add, list and delete notes.

## Run with Docker Compose
```
docker compose up -d
docker compose ps
open http://localhost:3000
```

## Run without Docker
```
npm install
npm test
npm start        # in-memory storage, http://localhost:3000
```

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /health | Health check |
| GET | /api/notes | List notes, newest first |
| POST | /api/notes | Add a note, body `{"text":"..."}` |
| DELETE | /api/notes/:id | Delete a note |
