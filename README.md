# Vocabulary Trainer

A MEVN-stack web application for learning vocabulary in three languages (English, French,
Japanese in romaji). Each user manages their own word list, tests themselves with a quiz, studies with
flashcards, and views statistics. Built for COMP1842 Web Programming 2, Part 2.

## Stack

- **Database:** MongoDB (Atlas or local), Mongoose 8
- **Backend:** Node 22, Express 4 (CommonJS)
- **Frontend:** Vue 3 (Options API), Vue Router 4, Vite, axios
- **Styling:** Sass (SCSS)

The frontend and backend are two separate applications that talk over an HTTP/JSON REST API.

## Requirements

- Node.js 22 and npm
- A MongoDB connection string (a free MongoDB Atlas cluster works)

## Project layout

```
backend/    Express API — models, controllers, routes, seed script
frontend/   Vue app — views, components, router, api, styles
```

## Backend setup and run

From the `backend/` folder:

```bash
cd backend
npm install

# Create the .env file from the template, then edit it with your values
cp .env.example .env      # Windows PowerShell: copy .env.example .env

npm run seed              # load the demo account + 100 sample words (optional)
npm start                 # starts the API on http://localhost:3000
```

`.env` needs three values (see `.env.example`):

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB connection string (database name `vocab`) |
| `PORT` | API port, defaults to `3000` |
| `JWT_SECRET` | Any long random string, used to sign login tokens |

Backend scripts:

| Command | Description |
|---------|-------------|
| `npm start` | Run the API |
| `npm run dev` | Run the API with auto-restart on file changes |
| `npm run seed` | Reset the demo account and load 100 sample words |

## Frontend setup and run

In a second terminal, from the `frontend/` folder:

```bash
cd frontend
npm install
npm run dev               # starts the app on http://localhost:5173
```

Open http://localhost:5173 in a browser. The frontend expects the backend to be running on
port 3000.

Frontend scripts:

| Command | Description |
|---------|-------------|
| `npm run dev` | Run the development server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |

## Logging in

Word lists are per user. Two ways to get started:

- **Demo account:** after running `npm run seed`, log in with username `demo` and password
  `demo1234`. It owns the 100 sample words.
- **Register:** create a new account from the Register page. Each new account starts with its
  own copy of the same 100 sample words.

## Features

- Create, read, update, and delete words in English, French, and Japanese (romaji)
- Search across all three languages, filter by category, sort by column
- Mark favorite words and filter to favorites only
- Quiz: multiple-choice, English to French or Japanese, with a "weak words" practice mode
- Audio pronunciation of words (browser Web Speech API)
- Flashcards: flip cards, choose the front language, favorites-only deck
- Statistics: word counts per category, quiz averages, daily streak, words to practise
- Accounts with login/logout; each user sees only their own words
- Light and dark theme (light by default)

## REST API

Base URL: `http://localhost:3000/api`. All `/words` and `/quiz` routes require a login token.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Log in |
| GET | `/auth/me` | Current user |
| GET | `/words` | List words (`?search=`, `?category=`, `?favorite=true`) |
| GET | `/words/:id` | Get one word |
| POST | `/words` | Create a word |
| PUT | `/words/:id` | Update a word |
| DELETE | `/words/:id` | Delete a word |
| GET | `/words/stats/summary` | Word totals per category |
| POST | `/quiz/results` | Save a finished quiz |
| GET | `/quiz/weak-words` | Lowest-accuracy words |
| GET | `/quiz/stats` | Quiz metrics for the Stats page |

## Documentation

- `RUN.md` — step-by-step run instructions and troubleshooting
- `ARCHITECTURE.md` — technical reference (layers, data model, API, design decisions)
- `DESIGN.md` — visual system
- `PRODUCT.md` — product intent
- `todo.md` — build phases and status
