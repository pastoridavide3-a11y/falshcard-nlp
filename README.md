# Flashcard Trainer (NLP)

A small, local multiple-choice flashcard trainer for studying NLP. No login, no
accounts, no remote backend, no database — clone it and run it on your machine.
Your progress is saved in the browser's `localStorage`.

## Run it

Requires [Node.js](https://nodejs.org/) (v18+).

```bash
npm install      # nothing to install — the app is dependency-free
npm run dev      # starts the local server
```

Then open **http://localhost:3000**.

To use a different port: `PORT=4000 npm run dev`.

## Tests

The cycle-based sampling logic is covered by unit tests:

```bash
npm test
```

## How it works

- **`data/flashcards.json`** is the static question set (135 questions). It is
  the starting data only — the app never rewrites it.
- **`localStorage`** holds your personal progress: completed sessions, per-question
  statistics, and the current sampling-cycle state.
- **Sessions** are 10 or 15 questions, drawn with *cycle-based sampling*: a question
  is not repeated until every question has appeared once in the current cycle, then
  the cycle resets.

Use **Reset progress** on the dashboard to clear your local progress (with a
confirmation). This never touches `data/flashcards.json`.

## Project layout

```
data/flashcards.json   static question set
server.js              zero-dependency static file server
public/index.html      app shell
public/styles.css      styles
public/js/state.js     question loading + localStorage progress
public/js/sampling.js  pure cycle-based sampling (unit-tested)
public/js/app.js       hash router
public/js/views/       dashboard, session, results, questions pages
test/sampling.test.js  sampling unit tests
```
