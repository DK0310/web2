# Architecture — COMP1842 MEVN Vocabulary CRUD

> Deep technical reference for the project. For the short operational guide (run commands,
> conventions, workflow rules) see [CLAUDE.md](CLAUDE.md).

---

## 1. Overview

A vocabulary-trainer web application built on the **MEVN stack** (MongoDB, Express, Vue, Node).
Users perform full **CRUD** on vocabulary words, each stored in multiple human languages, and can
test themselves with a quiz. Built for COMP1842 Web Programming 2, Part 2 (60%).

**Goals driving the architecture**
- Demonstrate a clean, layered, full-stack MEVN application.
- Be simple and well-commented enough to explain in a 7-minute video.
- Hit all four mark-boosters (see §9).

---

## 2. Tech stack

| Layer        | Technology              | Version | Role |
|--------------|-------------------------|---------|------|
| Database     | MongoDB Atlas (cloud)   | —       | Document store |
| ODM          | Mongoose                | 8       | Schema, validation, DB access |
| Server       | Node.js                 | 22      | Runtime |
| Web framework| Express                 | 4       | REST API (CommonJS) |
| Front-end    | Vue                     | 3 (Options API) | UI |
| Build tool   | Vite                    | latest  | Dev server + bundler |
| Routing      | Vue Router              | 5       | Client-side pages |
| HTTP client  | axios                   | latest  | Front-end → API calls |
| Styling      | Sass (SCSS)             | —       | Scoped component styles |

Supporting back-end libraries (all introduced by the auth booster, §12):

| Library              | Role |
|----------------------|------|
| `jsonwebtoken`       | Signs / verifies the 7-day login token |
| `bcryptjs`           | Hashes passwords before they are stored |
| `express-validator`  | Edge validation + `trim` on request bodies |
| `helmet`             | Secure HTTP response headers |
| `express-rate-limit` | Per-IP throttle on the auth endpoints |
| `cors`, `dotenv`     | Cross-origin access; `.env` config loading |

---

## 3. High-level architecture

Two independent applications communicating over HTTP/JSON.

```
┌─────────────────────────┐         HTTP / JSON          ┌─────────────────────────┐
│   FRONT-END (Vue+Vite)  │  ───────────────────────────▶│   BACK-END (Express)    │
│   http://localhost:5173 │                               │   http://localhost:3000 │
│                         │◀───────────────────────────  │                         │
│  Views → axios          │         JSON responses        │  Routes→Controllers→    │
│                         │                               │  Models                 │
└─────────────────────────┘                               └───────────┬─────────────┘
                                                                       │ Mongoose
                                                                       ▼
                                                          ┌─────────────────────────┐
                                                          │   MongoDB Atlas (cloud) │
                                                          └─────────────────────────┘
```

- **Separation of front-end and back-end** — they run as separate processes/ports, talk only via
  the REST API. CORS is enabled on the server so the Vite dev server can call it.
- **Stateless API** — no server sessions; each request is self-contained.

---

## 4. Back-end architecture

### 4.1 Layered MVC

A request passes through clearly separated layers, each with a single responsibility:

```
Request
  │
  ▼
[ server.js ]      app setup: middleware (cors, json), mounts routes, starts after DB connects
  │
  ▼
[ routes/ ]        maps URL + HTTP verb → controller function
  │
  ▼
[ controllers/ ]   reads req, calls the model, shapes res; no Express details leak into models
  │
  ▼
[ models/ ]        Mongoose schema: structure, validation, and DB access
  │
  ▼
MongoDB (Atlas)
```

No service layer — for simple CRUD the controllers are thin, so an extra layer would add
boilerplate without benefit. (Documented as a deliberate choice.)

### 4.2 Folder structure

```
backend/
├── server.js                 # entry: middleware, route mounting, server start
├── db.js                     # Mongoose connection (reads MONGODB_URI from .env)
├── seed.js                   # populates sample data (npm run seed)
├── .env                      # secrets: MONGODB_URI, PORT  (git-ignored)
├── .env.example              # template committed to the repo
├── models/
│   ├── Word.js               # schema: english, french, japanese, category, counters, favorite
│   ├── User.js               # auth: username + bcrypt password
│   └── QuizResult.js         # Phase 6c: one finished quiz per user
├── controllers/
│   ├── wordController.js      # getWords, getWord, createWord, updateWord, deleteWord, getStats
│   ├── authController.js      # register, login, me
│   └── quizController.js      # Phase 6c: submitResult, getWeakWords, getQuizStats
├── routes/
│   ├── words.js              # /api/words endpoints
│   ├── auth.js               # /api/auth endpoints
│   └── quiz.js               # Phase 6c: /api/quiz endpoints
├── data/
│   └── starterWords.js       # the 100-word starter set, shared by seed.js + register (DRY)
└── middleware/
    ├── errorHandler.js       # async wrapper + 404 handler + central error middleware
    ├── auth.js               # `protect` JWT guard → req.user
    ├── validate.js           # express-validator result → 400
    └── rateLimit.js          # `authLimiter` — per-IP throttle on login/register
```

### 4.3 Error handling

Instead of repeating `try/catch` in every controller:

- An **async wrapper** wraps each async controller and forwards thrown errors to `next()`.
- A **`notFound` handler** catches requests that matched no route and turns them into a 404 error.
- A single **error-handling middleware** (registered last in `server.js`) formats the response
  and sets the status code. Every error leaves the API in one shape: `{ message }`.

```
controller throws  →  asyncWrapper catches  →  next(err)  →  errorHandler middleware  →  JSON error
```

This keeps controllers focused purely on the happy path. (DRY + Separation of Concerns.)

### 4.4 Configuration & secrets

- `dotenv` loads `.env` at startup.
- `MONGODB_URI` (Atlas connection string) and `PORT` live in `.env`, never in code.
- `.env` is git-ignored; `.env.example` documents the required keys.

---

## 5. Data model

A single collection, `words`. Each document is one vocabulary entry.

```js
// models/Word.js
{
  english:  String,   // required — base language
  french:   String,   // required — language 2
  japanese: String,   // required — language 3, romaji  ← booster #3 (added field)
  category: String,   // optional, default "general"  (e.g. greetings, animals, food)
  owner:    ObjectId, // required — ref User; each word belongs to one user (per-user lists)
  timesSeen:    Number, // ← Phase 6c: times answered in a quiz (default 0)
  timesCorrect: Number, // ← Phase 6c: times answered correctly (accuracy = correct/seen)
  favorite:     Boolean,// ← Phase 6c: user has starred this word (default false)
  createdAt: Date,    // auto (timestamps)
  updatedAt: Date     // auto (timestamps)
}

// models/User.js  ← auth (booster #4)
{
  username: String,   // required, unique, lowercase
  password: String,   // required, bcrypt-hashed, select:false (never returned)
  createdAt: Date,
  updatedAt: Date
}

// models/QuizResult.js  ← Phase 6c: one finished quiz per user
{
  owner:     ObjectId, // required — ref User (per-user, scoped like Word.owner)
  direction: String,   // 'en-fr' | 'en-ja' (English → French / Japanese)
  score:     Number,   // number correct
  total:     Number,   // number of questions
  createdAt: Date,     // auto — the "when" used for streaks / daily goal
  updatedAt: Date
}
```

- **Phase 6c** adds quiz analytics: `QuizResult` records each finished quiz, while per-word
  `timesSeen`/`timesCorrect` counters give accuracy (used by the "weak words" practice mode).
  `favorite` powers starred words + the favorites filter/deck.

- Validation lives at the schema layer (`required`, `trim`).
- The **3rd language (`japanese`)** is the booster field, threaded end-to-end:
  model → controller → API → add form → edit form → list → quiz.
  It holds **romaji** (Hepburn, long vowels spelled out: `kyuu`, `arigatou`) rather than kana
  or kanji, so it is typeable on any keyboard and the `?search=` regex matches it exactly the
  same way as the other two languages — no extra input method or collation needed.
- `Word.owner` scopes all word queries to the logged-in user (see §12).

---

## 6. REST API contract

Base URL: `http://localhost:3000/api/words`

| Method | Path                  | Body            | Success | Description |
|--------|-----------------------|-----------------|---------|-------------|
| GET    | `/`                   | —               | 200     | List words. Optional `?search=` (any language), `?category=`, `?favorite=true` |
| GET    | `/:id`                | —               | 200     | Get one word (used by edit page) |
| POST   | `/`                   | word fields     | 201     | Create a word |
| PUT    | `/:id`                | word fields     | 200     | Update a word (incl. `favorite` toggle) |
| DELETE | `/:id`                | —               | 200     | Delete a word |
| GET    | `/stats/summary`      | —               | 200     | Totals + counts per category (Stats page) |

**Quiz** — base `http://localhost:3000/api/quiz` (Phase 6c, all require a token)

| Method | Path           | Body                                   | Success | Description |
|--------|----------------|----------------------------------------|---------|-------------|
| POST   | `/results`     | `{ direction, answers:[{wordId,correct}] }` | 201 | Record a finished quiz; folds answers into word accuracy counters |
| GET    | `/weak-words`  | —                                      | 200     | User's lowest-accuracy words (practice-mode pool) |
| GET    | `/stats`       | —                                      | 200     | Quiz metrics: totals, average %, streaks, daily goal, weak words |

**Conventions**
- Correct HTTP verbs and status codes (`200`, `201`, `400` validation, `401` unauthenticated,
  `404` not found, `500`).
- JSON in, JSON out — every error, including an unmatched route, returns `{ message }`.
- `stats/summary` is declared before `/:id` so "stats" isn't parsed as an id.

**Authentication** — base `http://localhost:3000/api/auth`

| Method | Path        | Body                     | Success | Description |
|--------|-------------|--------------------------|---------|-------------|
| POST   | `/register` | `{ username, password }` | 201     | Create account → `{ token, user }` |
| POST   | `/login`    | `{ username, password }` | 200     | Log in → `{ token, user }` |
| GET    | `/me`       | —                        | 200     | Current user (requires token) |

- **All `/api/words` routes now require `Authorization: Bearer <token>`** (401 without) and are
  scoped to the token's user — someone else's word returns 404. See §12.

---

## 7. Front-end architecture

### 7.1 Component model

```
App.vue                       # shell: <nav> menu + <router-view/>
 ├── router/index.js          # named routes + the auth guard
 ├── views/  (routed pages)
 │    ├── HomeView.vue        # landing page (the only page that works signed out)
 │    ├── WordListView.vue    # table, search/filter, edit + delete actions
 │    ├── AddWordView.vue     # create form
 │    ├── EditWordView.vue    # update form (loads by :id)
 │    ├── TestView.vue        # quiz  ← booster #1 (+ Phase 6c: weak-word mode, audio, DB persist)
 │    ├── FlashcardView.vue   # flip-card study mode  ← Phase 6c (new menu item + page)
 │    ├── StatsView.vue       # statistics  ← booster #2 (+ Phase 6c: quiz performance panel)
 │    ├── LoginView.vue / RegisterView.vue  # auth (booster #4)
 │    └── ...
 ├── stores/ (reactive, no Pinia)
 │    ├── auth.js             # token + user
 │    └── theme.js            # ← Phase 6c: light/dark preference (data-theme on <html>)
 ├── components/
 │    └── WordForm.vue        # the shared Add/Edit field set (§7.1)
 ├── api/                     # http.js (shared axios) + words.js + auth.js + quiz.js
 ├── assets/styles/main.scss  # global design tokens + shared base classes (§7.4)
 └── utils/
      └── speak.js            # ← Phase 6c: audio pronunciation (Web Speech API)
```

- **Views vs components** — `views/` are routed pages; `components/` holds reusable UI
  pieces. The one shared component is **`components/WordForm.vue`**: the trilingual field set
  used by both `AddWordView` and `EditWordView` (DRY). It follows **props-down / events-up** —
  the parent passes `initial`/`saving`/`error`/`submitLabel` down and receives a `submit`
  event carrying the fields; the view owns the API call. It declares `emits: ['submit']` —
  without that, Vue also binds the parent's handler as a *native* listener on the root
  `<form>`, so every save fired twice (once with a DOM Event → a spurious 400).
- **Options API** throughout (`data()`, `methods`, `computed`, lifecycle hooks) — matches the labs
  and is easy to narrate.

### 7.2 Data flow

```
View mounted()  →  axios call to API  →  data() state updated  →  template re-renders
User input      →  v-model binds to data()  →  submit → axios POST/PUT  →  router redirect
Parent → child  =  props (down)
Child → parent  =  $emit events (up)
```

- **State:** simple per-view local state (`data()`), no Pinia. Each page fetches what it needs.
  The only shared state is two small reactive stores — `stores/auth.js` (token + user) and
  `stores/theme.js` (light/dark) — because both are read by the masthead *and* by pages.
- **Persistence:** `localStorage` holds the auth token/user, the theme choice, and a mirror of
  the quiz score history. Quiz results themselves are persisted **server-side** as `QuizResult`
  documents (§13); the local copy is just an offline fallback for the Test page's own
  "recent scores / personal best" panel.
- **HTTP:** all calls go through `api/http.js` — one shared axios instance holding the base URL
  `http://localhost:3000/api` plus the token and 401 interceptors (DRY). `api/words.js`,
  `api/auth.js` and `api/quiz.js` are thin wrappers over it; views never call axios directly.

### 7.3 Routing

All routes are **named**; guarded pages carry `meta.requiresAuth`, the auth pages `meta.guestOnly`.

| Path              | Name          | View            | Menu item | Meta |
|-------------------|---------------|-----------------|-----------|------|
| `/`               | `home`        | HomeView        | (wordmark) | — (its buttons switch on `auth`) |
| `/login`          | `login`       | LoginView       | Log in (signed out) | `guestOnly` |
| `/register`       | `register`    | RegisterView    | Register (signed out) | `guestOnly` |
| `/words`          | `words`       | WordListView    | Words | `requiresAuth` |
| `/words/add`      | `word-add`    | AddWordView     | Add | `requiresAuth` |
| `/words/:id/edit` | `word-edit`   | EditWordView    | (from list) | `requiresAuth` |
| `/test`           | `test`        | TestView        | Test | `requiresAuth` |
| `/flashcards`     | `flashcards`  | FlashcardView   | Flashcards (new, Phase 6c) | `requiresAuth` |
| `/stats`          | `stats`       | StatsView       | Stats (new) | `requiresAuth` |

The masthead is auth-aware: signed out it shows Log in / Register; signed in it shows the app
links, the username, Log out, and the light/dark toggle.

### 7.4 Styling

- Sass (SCSS), `<style lang="scss" scoped>` per component to avoid global leakage.
- A global token layer in `src/assets/styles/main.scss` defines OKLCH design tokens as CSS
  custom properties (`--paper`, `--ink`, `--accent` oxblood, type scale, `--radius`, motion),
  plus shared base classes (buttons, forms). Components read tokens via `var(--…)`.
- Self-hosted fonts (Fontsource, bundled — no CDN): Source Serif 4 + Inter.
- The visual system — "The Dictionary", an editorial/scholarly theme — is documented in
  [DESIGN.md](DESIGN.md); its strategy lives in [PRODUCT.md](PRODUCT.md).
- **Light/dark (Phase 6c):** light is the default; a **dark** edition re-derives the colour
  tokens under `:root[data-theme='dark']` (verified WCAG AA). The `theme` store sets
  `data-theme` on `<html>` and remembers the choice in `localStorage`; type/shape/motion tokens
  are shared, so only colours change.

---

## 8. Cross-cutting concerns

| Concern        | Approach |
|----------------|----------|
| Validation     | Two layers on the server — `express-validator` rules at the route edge, then the Mongoose schema (`required`, `trim`); plus `required` form checks on the client |
| Error handling | `notFound` + central Express error middleware + async wrapper (back-end); user-facing messages and loading/empty/error states in every view (front-end) |
| Auth           | JWT `protect` guard on `/api/words` + `/api/quiz`; router `beforeEach` guard on the client (§12) |
| CORS           | `cors` middleware enabled so the Vite dev server may call the API |
| Config/secrets | `.env` via `dotenv`, git-ignored; `.env.example` template (`MONGODB_URI`, `PORT`, `JWT_SECRET`) |
| Security notes | No secrets in code; input validated; Atlas network access + DB user (LO2 talking points) |

---

## 9. Mapping to coursework mark-boosters

| # | Booster (from brief)             | Where in this architecture |
|---|----------------------------------|----------------------------|
| 1 | Implement the test page          | `TestView.vue` quiz |
| 2 | Add a new menu item + page       | `StatsView.vue` + nav link + `/stats` route + `/stats/summary` API |
| 3 | Add a 3rd language field         | `japanese` (romaji) threaded model → API → forms → list → quiz |
| 4 | Own extra functionality          | Search/filter + sort, score history, auth (§12), **Phase 6c** (§13): DB quiz analytics, weak-word practice, flashcards, audio, favorites, streaks, dark mode |

---

## 10. Design principles applied

- **Separation of Concerns** — layers (routes/controllers/models) and views/components each do one job.
- **DRY** — central error handling and one async wrapper; one shared axios instance behind the
  `api/` wrappers; one starter word list shared by `seed.js` and `register`; one shared
  `WordForm` component behind the Add/Edit pages.
- **Single Responsibility** — controllers handle HTTP; models handle data.
- **RESTful design** — predictable resources, verbs, and status codes.
- **Config separated from code** — secrets in `.env`.
- **Stateless API** — scalable, simple to reason about.

### Deliberate non-goals (kept simple on purpose)
- No service layer (CRUD too thin to justify it).
- No Pinia (per-view state is sufficient — the only shared state is two small reactive stores,
  `auth` and `theme`).
- Only one shared component (`WordForm`) — the Add/Edit forms are the single piece of UI reused
  across two pages (see §7.1); other views stay self-contained.
- ~~No authentication~~ → **authentication added** (booster #4): JWT + bcrypt, per-user word lists.
  See §12.

These are intentional, documented trade-offs — good points to mention in the video.

---

## 11. Run / dev workflow

> Full step-by-step instructions and troubleshooting: [RUN.md](RUN.md).

```bash
# Back-end
cd backend
npm install
cp .env.example .env        # then paste your Atlas URI into .env
npm run seed                # load sample words
npm start                   # http://localhost:3000

# Front-end (separate terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Seeding creates a ready-to-demo account: **`demo` / `demo1234`** (owns 100 sample words
across 10 categories).

---

## 12. Authentication & authorization (booster #4)

Added as the "own extra functionality" booster — kept simple and explainable.

```
register / login  →  bcrypt verify  →  sign JWT (7d)  →  client stores token (localStorage)
every request     →  Authorization: Bearer <token>  →  protect middleware  →  req.user
```

### Back-end
- `models/User.js` — `username` (unique) + bcrypt-hashed `password` (`select:false`); `pre('save')`
  hashes, `comparePassword()` verifies.
- `controllers/authController.js` — `register` / `login` (issue JWT) / `me`; `middleware/auth.js`
  `protect` verifies the Bearer token and sets `req.user`. **`register` also gives each new
  account its own copy of the 100 starter words** (`data/starterWords.js`, shared with `seed.js`
  — DRY), so every user's list is populated yet still independent (per-user CRUD).
- `routes/words.js` uses `router.use(protect)`; every word controller filters by
  `owner: req.user._id` (create sets it; get/update/delete use `findOne({ _id, owner })` → 404 for
  another user's word). This prevents horizontal privilege escalation.
- The central error handler maps JWT errors → 401 and duplicate-username → 400.

### Front-end
- `stores/auth.js` — small reactive store (no Pinia): `token` + `user`, mirrored to `localStorage`.
- `api/http.js` — shared axios instance; request interceptor attaches the token, response
  interceptor logs out + redirects on 401. `api/words.js` reuses it (one base URL, DRY).
- `views/LoginView.vue` + `RegisterView.vue`; router `beforeEach` guards `meta.requiresAuth` routes
  and keeps signed-in users off `meta.guestOnly` (login/register). Masthead is auth-aware.

### Security notes (LO2 talking points)
- Passwords bcrypt-hashed; never stored or returned in plaintext.
- `JWT_SECRET` in `.env`, not code.
- **Trade-off:** JWT in `localStorage` is simple and explainable but XSS-exposed; a production app
  would prefer an httpOnly, SameSite cookie. Deliberate, documented choice.
- Legal/GDPR angle: storing user credentials introduces data-protection responsibilities.

### Hardening (defense in depth)
- **`helmet`** — secure HTTP response headers (nosniff, X-Frame-Options, HSTS, cross-origin policy).
- **`express-rate-limit`** — throttles `/api/auth/login` + `/register` per IP (30 / 15 min) to blunt
  brute-force / credential-stuffing.
- **`express-validator`** — edge validation + `trim` on auth and word inputs (in addition to the
  Mongoose schema). We deliberately do **not** `escape()` word fields (it would corrupt real
  vocabulary like "l'eau"); Vue escapes template output, covering display-side XSS.
- **Search input is regex-escaped** — `?search=` is compiled into a `RegExp`, so
  `getWords` escapes the regex metacharacters first. Without it, searching for a
  character like `(` would throw a syntax error and return 500 instead of no results.
- Ownership checks in every word controller prevent horizontal privilege escalation.

---

## 13. Phase 6c — extra features ("own functionality", cont.)

Further features beyond the four boosters, each kept simple and explainable. All follow the
existing patterns (layered MVC back-end, Options-API views, the "Dictionary" design system).

### Back-end (same conventions as §4)
- **`models/QuizResult.js`** — one finished quiz per user (`direction`, `score`, `total`,
  timestamps), scoped by `owner` like `Word`.
- **`Word` counters + favorite** — `timesSeen` / `timesCorrect` (accuracy) and `favorite`.
- **`controllers/quizController.js`** (thin, `asyncHandler`, scoped to `req.user`):
  - `submitResult` — create a `QuizResult` and fold each answer into word counters in one
    `bulkWrite`.
  - `getWeakWords` — aggregate: words with `timesSeen > 0` sorted by accuracy ascending.
  - `getQuizStats` — totals, average %, current/longest daily streak and today-vs-goal
    (derived in JS from `QuizResult` timestamps), plus a short weak-words list.
- **`routes/quiz.js`** — `router.use(protect)` + express-validator; mounted at `/api/quiz`.
- Favorites reuse `PUT /api/words/:id` (a `favorite` rule added to the update validators) and
  a `?favorite=true` filter in `getWords` — no new word endpoint.

### Front-end
- **Quiz** (`TestView.vue`) — POSTs results to `/api/quiz/results` on finish (localStorage
  history kept as an offline mirror); a "My weak words" setup mode pulls `/api/quiz/weak-words`;
  **Listen** buttons speak prompt/answer.
- **Flashcards** (`FlashcardView.vue`) — self-paced flip-card study: choose the front language,
  favorites-only deck, shuffle, keyboard nav (←/→, Space), per-language audio, star toggle.
- **Stats** (`StatsView.vue`) — a quiz-performance panel (quizzes, average, streak, daily-goal
  bar, weak-words list) fetched in parallel with the category summary.
- **Audio** (`utils/speak.js`) — Web Speech API wrapper mapping language → BCP-47 (`en-GB` /
  `fr-FR` / `ja-JP`); feature-detected, no backend, no external service. Japanese is sent as
  romaji, so pronunciation quality depends on the voice engine installed.
- **Favorites** — star toggle + "Favorites only" filter in the word ledger, and a favorites
  deck in flashcards (`api/words.toggleFavorite`).
- **Dark mode** — `stores/theme.js` (reactive, `localStorage`, sets `data-theme`); a dark token
  block in `main.scss` re-derives the OKLCH palette (verified AA); masthead toggle. Light default.

### Design
- All UI follows the "Dictionary" system in [DESIGN.md](DESIGN.md): serif for words, sans for
  chrome, oxblood accent, hairline rules, **no decorative icons/emoji** (audio = text "Listen",
  favorites = a text label + star mark), colour never the sole signal, reduced-motion fallbacks.
