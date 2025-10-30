Live Session Demo

A small web app that creates and shares a live session link with a video player. Uses Node.js, Express, and SQLite (via better-sqlite3).

## Features
- Creates `live_sessions` table with columns: `id`, `type`, `unique_id`, `userurl`
- Admin can start a session; the app stores session data and displays a shareable link
- Student opens the link and sees the same video player screen
- Player with Play, Pause, Volume, Fullscreen, and settings via video.js

## Tech Stack
- Backend: Node.js + Express, SQLite (better-sqlite3)
- Frontend: HTML/CSS + video.js (CDN)

## Getting Started

### Prerequisites
- Node.js 18+ installed

### Install
```bash
npm install
```

### Run
```bash
npm start
```
Then open `http://localhost:3000`.

## How it works
- Click "START SESSION" to create a session. The server:
  - Generates `unique_id`
  - Stores `type = admin`, `unique_id`, and `userurl`
  - Returns the session, and the UI shows the share link `/s/:unique_id`
- Students open the share link and get the same video screen. The session uses the same `unique_id` and remains active until removed from the DB.

## Notes
- The app uses a local `live-session.db` file in the project root. Table is created automatically.
- Sample video: Big Buck Bunny (public demo video).
- You can replace the video source in `public/index.html` if desired.

## Endpoints
- `POST /api/sessions` → creates a new session
- `GET /api/sessions/:uniqueId` → returns stored session

## Customization Ideas
- Add WebSockets to sync play/pause across admin and students
- Add expiry timestamps to sessions
- Add authentication/roles (admin vs student)
- Persist who joined a session and when

## Repository
- GitHub: https://github.com/Mridul-Tilwaliya/live-session

