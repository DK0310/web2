# How to run

Step-by-step runbook for starting the app on a fresh machine. Commands are written for
**Windows PowerShell** (the project's dev environment); notes for bash/macOS are included
where they differ.

The app is **two separate programs** that must both be running:

| Part | Folder | URL | Purpose |
|------|--------|-----|---------|
| Back-end API | `backend/` | http://localhost:3000 | Express + MongoDB |
| Front-end | `frontend/` | http://localhost:5173 | Vue + Vite dev server |

You will need **two terminal windows** — one for each. Closing a terminal stops that part.

---

## 0. Prerequisites

- **Node.js 22** and npm — check with `node -v` (expect `v22.x`) and `npm -v`
- A **MongoDB connection string**. A free MongoDB Atlas cluster (M0) works; a local MongoDB
  install works too.

> **PowerShell note:** Windows PowerShell 5.1 does **not** support `&&` to chain commands.
> Run each line separately, or use `;` between them.

---

## 1. Back-end (terminal 1)

### 1.1 Install dependencies

```powershell
cd backend
npm install
```

### 1.2 Create the `.env` file

Secrets are never committed, so you create `.env` from the template:

```powershell
Copy-Item .env.example .env
```

```bash
# bash / macOS
cp .env.example .env
```

Then open `backend/.env` and fill in three values:

| Variable | What to put |
|----------|-------------|
| `MONGODB_URI` | Your MongoDB connection string. Atlas format: `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/vocab?retryWrites=true&w=majority` |
| `PORT` | `3000` (leave as is unless the port is taken) |
| `JWT_SECRET` | Any long random string — it signs the login tokens |

If you use Atlas, also make sure the cluster's **Network Access** allows your IP (or
`0.0.0.0/0` for coursework), and that the database user's password is URL-encoded in the
string if it contains special characters.

### 1.3 Load the sample data

```powershell
npm run seed
```

This creates a ready-to-demo account and its 100 sample words:

```
Seeded 100 words for user "demo" (password: demo1234).
```

**What `seed` does and does not touch:** it deletes and recreates *only* the `demo` account,
its words and its quiz history. Any other accounts you registered are left alone.

Run it whenever you want a clean demo state — for example just before recording the video.

### 1.4 Start the API

```powershell
npm start
```

Expected output:

```
MongoDB connected
Server running on http://localhost:3000
```

Leave this terminal running. To check it works, open http://localhost:3000 in a browser —
you should see `{"message":"Vocab API running"}`.

---

## 2. Front-end (terminal 2)

Open a **second** terminal:

```powershell
cd frontend
npm install
npm run dev
```

Expected output:

```
VITE ready in ... ms
➜  Local:   http://localhost:5173/
```

Open **http://localhost:5173** in a browser.

---

## 3. Log in

Word lists are per user, so you must sign in before you can see anything:

- **Demo account** — username `demo`, password `demo1234` (exists after `npm run seed`)
- **Or register** a new account from the Register page — each new account automatically gets
  its own copy of the same 100 starter words

---

## 4. All the npm scripts

**Back-end** (`backend/`)

| Command | What it does |
|---------|--------------|
| `npm start` | Run the API |
| `npm run dev` | Run the API with auto-restart on file changes (`node --watch`) |
| `npm run seed` | Reset the `demo` account and reload the 100 sample words |

**Front-end** (`frontend/`)

| Command | What it does |
|---------|--------------|
| `npm run dev` | Development server with hot reload (use this normally) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |

---

## 5. Troubleshooting

**`Missing MONGODB_URI. Copy .env.example to .env and add your Atlas string.`**
`backend/.env` is missing or the variable is empty. See step 1.2. Note the file must be
called exactly `.env`, inside `backend/`, not in the project root.

**`MongoDB connection error: ...` then the server exits**
The connection string is wrong, the password is wrong, or your IP is not on the Atlas
Network Access allowlist. The server deliberately refuses to start without a database.

**Front-end loads but every page says "Could not load words. Is the backend running?"**
Terminal 1 is not running, or it crashed. The front-end always calls
`http://localhost:3000/api` — if you changed `PORT`, update `baseURL` in
`frontend/src/api/http.js` to match.

**`EADDRINUSE: address already in use :::3000`**
Another process holds port 3000 — often an old server you forgot to stop. Find and stop it:

```powershell
Get-NetTCPConnection -LocalPort 3000 | Select-Object OwningProcess
Stop-Process -Id <the id shown> -Force
```

**You get logged out unexpectedly / everything redirects to the login page**
The login token lasts 7 days; after that the API returns 401 and the app signs you out
automatically. Just log in again.

**Saving a word fails with `Japanese is required`**
Your database still holds older records from before the third language was switched to
Japanese. Run `npm run seed` (step 1.3). If the affected words belong to an account other
than `demo`, register a fresh account instead — seeding does not touch other users' data.

**`Too many attempts. Please wait a few minutes and try again.`**
The login/register endpoints are rate-limited to 30 attempts per IP per 15 minutes. Wait it
out — this is intentional protection, not a bug.

**Changes to the code do not appear**
The front-end hot-reloads automatically. The back-end does **not** with `npm start` — stop
it (`Ctrl+C`) and start again, or use `npm run dev` for auto-restart.

---

## 6. Stopping everything

Press `Ctrl+C` in each terminal. Nothing runs in the background; the data stays in MongoDB
until the next `npm run seed`.
