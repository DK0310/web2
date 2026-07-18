# Build Plan — COMP1842 MEVN Vocabulary CRUD

Phased TODO for Part 2. Build top-to-bottom; each phase ends in something runnable/verifiable.
See [ARCHITECTURE.md](ARCHITECTURE.md) for the design and [CLAUDE.md](CLAUDE.md) for conventions.

**Legend:** `[ ]` todo · `[~]` in progress · `[x]` done
**Reminder:** never `git commit`/`push` unless explicitly told.

---

## Phase 0 — Environment & database setup  ✅ COMPLETE
Goal: a connected, runnable empty backend.
- [x] Confirm Node / npm / git (Node 22.15.1, npm 10.9.2, git 2.49.0)
- [x] Create free **MongoDB Atlas** account + cluster (Cluster0, M0 free)
- [x] Create DB user + allow network access (user `vocabuser`, IP allowlist 0.0.0.0/0)
- [x] Copy connection string into `backend/.env` (`MONGODB_URI`, DB name `vocab`)
- [x] Verify `db.js` connects (start server → "MongoDB connected" ✓)
**Done when:** `npm start` connects to Atlas with no errors. ✓ verified — server boots, root endpoint returns JSON.

---

## Phase 1 — Back-end: data model + core CRUD API  ✅ COMPLETE
Goal: a working REST API for words.
- [x] `models/Word.js` — schema: `english`, `french`, `german`, `category`, timestamps
- [x] `controllers/wordController.js` — getWords, getWord, createWord, updateWord, deleteWord, getStats
- [x] `routes/words.js` — wire `/api/words` endpoints (`/stats/summary` before `/:id`)
- [x] `middleware/errorHandler.js` — async wrapper + 404 + central error handler; controllers refactored off try/catch
- [x] `server.js` — middleware (cors, json), mount routes, notFound+errorHandler last, start after DB
- [x] `seed.js` — 12 sample trilingual words (`npm run seed` ✓)
**Done when:** all 5 CRUD endpoints tested and return correct data + status codes. ✓ verified via curl:
list/search/filter/stats/get → 200, create → 201, validation → 400, missing/bad id + unknown route → 404, delete → 200.

---

## Phase 2 — Front-end: base app + core CRUD UI  ✅ COMPLETE
Goal: the app runs and you can manage words in the browser.
- [x] Vue Router setup + `App.vue` nav menu + `<router-view>` (Options API, named routes)
- [x] `HomeView` — landing page / intro
- [x] `WordListView` — table of words (English | French | German | Category) + loading/empty/error states
- [x] `AddWordView` — create form (`v-model`, submit → POST)
- [x] `EditWordView` — load word by `:id` (prop), update form → PUT
- [x] Delete action from the list (confirm → DELETE, local list update)
- [x] axios wired via `src/api/words.js` (single base URL, DRY)
- [x] Base SCSS styling (tokens + nav, table, forms, buttons in `assets/styles/main.scss`)
**Done when:** full create → read → update → delete works end-to-end in the browser.
✓ verified with Playwright (13/13 checks, 0 console/network errors): home/nav, 12-row trilingual
table, add→13 rows, edit pre-fill+save, delete→12 rows. Screenshots captured.

---

## Phase 3 — Booster #3: 3rd language wired end-to-end  ✅ COMPLETE
Goal: prove the `german` field flows through the whole stack.
- [x] Confirm `german` in model + API (from Phase 1)
- [x] Add German input to Add form
- [x] Add German input to Edit form (pre-filled)
- [x] Show German column in the list
- [x] Make sure German is included in search (search box added to list; backend `$or` matches german)
**Done when:** a word can be created/edited/displayed/searched in all 3 languages.
✓ verified with Playwright: create/edit/display proven in Phase 2; search proven here —
EN "bread", FR "chien"→dog, DE "wasser"→water/wasser, case-insensitive partial "AU"→3 hits,
no-match empty state, clear→12 rows. 0 console errors. (Search box also completes a Phase 6 item.)

---

## Phase 4 — Booster #1: Test / quiz page  ✅ COMPLETE
Goal: an interactive self-test.
- [x] `TestView` — random English word, multiple-choice (setup→playing→done state machine)
- [x] User selects the translation (English → French or German, chosen on setup screen)
- [x] Check answer → mark right/wrong (green/red feedback + correct answer shown), advance
- [x] Track score, show final result at the end (X / 10 + message)
- [x] "Restart quiz" option ("Play again" → back to setup)
- [x] Add "Test" to the nav menu + `/test` route
**Done when:** a full quiz can be played start-to-finish with a score.
✓ verified with Playwright: nav→quiz, German direction, 10 Qs with "Question N / 10", feedback
agrees with right/wrong each Q, score tallied correctly (3/10), result screen, restart→setup. 0 console errors.
Design: 4-option MC, fixed 10 Qs, distractors from other words' target-language values. (Typed mode + timer = Phase 6.)

---

## Phase 5 — Booster #2: Stats page (new menu item + page)  ✅ COMPLETE
Goal: a second new page with its own route + data.
- [x] `GET /api/words/stats/summary` — total + counts per category (Phase 1)
- [x] `StatsView` — total headline + per-category breakdown (loading/error/empty states)
- [x] Add "Stats" to the nav menu + `/stats` route
- [x] (optional) simple proportional bars for category counts
**Done when:** Stats page loads live numbers from the API.
✓ verified with Playwright: nav→stats, total=12 matches API, 4 category bars match API counts,
add word→total 13 + new "nature" bar appears, cleanup→back to 12. 0 console errors.

---

## Phase 6 — Booster #4: Own extra functionality  ✅ (core set done)
Goal: features beyond the brief (pushes into the top band). Pick from:
- [x] Search box + category filter on the list (server-side `?search=`/`?category=`) — search (Phase 3) + category dropdown; combine correctly
- [x] Sort columns (click English/French/German/Category header → asc/desc, client-side, ▲/▼ indicator)
- [x] Quiz score history (localStorage: recent 5 + best, shown on setup + result; persists across reload)
- [ ] Quiz timer mode (deferred — optional extra flair)
- [x] Loading / empty / error states for nicer UX (already present across all views)
**Done when:** at least one substantial extra feature works and is documented.
✓ verified with Playwright (13/13, 0 console errors): German sort asc/desc + arrow, filter "animals"→3 rows,
filter+search combine (animals+"cat"→1), reset→12, history hidden→1 entry→persists reload, Best line matches.

---

## Phase 6b — Auth (booster #4): login / logout + per-user word lists  ✅ COMPLETE
Goal: real authentication so each user has their own vocabulary.
- [x] Backend: `User` model (bcrypt), `authController` (register/login/me), `protect` middleware, `routes/auth.js`
- [x] Backend: `Word.owner` + all word routes protected & scoped to the logged-in user
- [x] Backend: errorHandler maps duplicate-username→400 and JWT errors→401; seed creates `demo`/`demo1234`
- [x] Frontend: shared `api/http.js` (token interceptor), reactive `stores/auth.js` (no Pinia), `api/auth.js`
- [x] Frontend: `LoginView` + `RegisterView`, router guards (`requiresAuth`/`guestOnly`), auth-aware masthead
**Done when:** users can register/login/logout and only see their own words.
✓ verified — backend curl matrix (register 201, dup 400, bad login 401, /me & /words 401 without token,
ownership 404 across users, per-user stats); Playwright (guard redirect, register→empty list, add word,
logout, demo sees 12 not the new user's word, persistence). 0 console errors. See ARCHITECTURE.md §12.

---

## Phase 6c — Extra features (further "own functionality")  ✅ COMPLETE
Goal: push further into the top band. All UI built/refined via the impeccable skill to match
the "Dictionary" design system (PRODUCT.md/DESIGN.md). Build backend-first; each item runnable.
- [x] DB-backed quiz stats: `QuizResult` model + `quizController` + `/api/quiz/*` routes;
      Word gains `timesSeen`/`timesCorrect`; results persisted per user (POST on quiz finish)
- [x] Weak-word practice mode: `GET /api/quiz/weak-words` + a setup option in TestView
- [x] Streaks / daily goal: derived from QuizResult timestamps, shown on the Stats page
- [x] Audio pronunciation: `utils/speak.js` (Web Speech API, en-GB/fr-FR/de-DE) in quiz + flashcards
- [x] Favorites / starred words: `favorite` field (reuse PUT + `?favorite=` filter) + star UI + filter
- [x] Flashcard study mode: new `/flashcards` view + named route + nav link (flip card, keyboard nav)
- [x] Dark mode (light stays default): `stores/theme.js` + `[data-theme="dark"]` OKLCH token
      block in main.scss + masthead toggle; tokens re-derived (verified AA); DESIGN.md updated
- [x] Docs: update ARCHITECTURE.md (§13: QuizResult, /api/quiz, Word fields, theme store) + DESIGN.md
**Done when:** each feature works end-to-end, verified (curl + browser/`/verify` + impeccable audit).
✓ verified — backend curl matrix (submit→201 + counters increment, weak-words sorted, stats
streak/avg/goal, favorite toggle + `?favorite=true`, empty-answers 400, no-token 401, cross-user
scoping empty); Playwright 11/11 (login, star + favorites filter, flashcard flip/next, full quiz
→ score persists, Stats quiz panel, dark toggle + reload-persist + back to light). 0 console errors.

---

## Phase 7 — Polish & quality
Goal: submission-ready.
- [ ] Comment code clearly (must be explainable on camera)
- [ ] Consistent SCSS styling across pages
- [ ] Handle errors gracefully (failed requests, empty lists, invalid input)
- [ ] `/code-review` pass for correctness + cleanup
- [ ] `/verify` the key features actually work
- [ ] Update README with run instructions
**Done when:** app is clean, robust, and documented.

---

## Phase 8 — Submission & video prep
Goal: deliverables ready (per the brief).
- [ ] Zip the final front-end `src/` folder
- [ ] Plan the 7-min video script (run servers → demo CRUD → 3rd language → quiz → stats → code talk-through)
- [ ] Record MP4 (≤ 7 min) — REQUIRED, or Part 2 isn't marked
- [ ] Final check against the brief's deliverables list
**Done when:** zip + video are ready to submit.

---

## Pending from you
- [ ] Week 6/8 lab CRUD code/screenshots (to confirm exact base system) — send when available
- [ ] MongoDB Atlas connection string (Phase 0)
