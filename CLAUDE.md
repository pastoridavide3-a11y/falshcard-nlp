# Project Context: Local Flashcard Training Web App

I want to build a small local web app for training with multiple-choice flashcards.

The app should be a simple GitHub repository that users can download or clone and run locally on their own machine.

There must be no login, no user accounts, no remote backend, no remote database, no required deployment, and no external service dependency for normal usage.

The app should run locally using Node.js. The exact frontend structure can be decided during implementation, but it should remain simple, readable, and easy to maintain.

The priority is correct behavior, not fancy UI.

---

# Core idea

The app is a flashcard / quiz training tool.

Inside the repository there will be a data folder containing a JSON file with all the questions.

Expected folder:

data/
└── flashcards.json

The file data/flashcards.json is the initial source of questions used by the app.

The app should load questions from this JSON file and allow the user to train through short randomized sessions.

---

# Current JSON structure

The current JSON file should be normalized into a simple structure.

I want the JSON to contain only the fields needed for the app.

The required fields for each question are:

- question ID
- question text
- possible answers
- correct answer
- counters for statistics

The preferred structure is:

[
  {
    "id": "q001",
    "question": "A strong research question should:",
    "answers": [
      "Explain why and when something works",
      "Ignore assumptions",
      "Focus only on results",
      "Be very short"
    ],
    "correctAnswerIndex": 0,
    "stats": {
      "shown": 0,
      "correct": 0,
      "wrong": 0
    }
  }
]

---

# Field explanation

## id

A unique question identifier.

Example:

"id": "q001"

The ID should be stable and should not change over time, because it will be used to connect questions with statistics, session history, and sampling logic.

---

## question

The text of the question.

Example:

"question": "A strong research question should:"

---

## answers

An array containing the possible multiple-choice answers.

Example:

"answers": [
  "Explain why and when something works",
  "Ignore assumptions",
  "Focus only on results",
  "Be very short"
]

The order of answers in the JSON matters because the correct answer is identified through an index.

---

## correctAnswerIndex

The zero-based index of the correct answer inside the answers array.

Example:

"correctAnswerIndex": 0

This means that the first answer in the answers array is correct.

Another example:

"correctAnswerIndex": 2

This means that the third answer in the answers array is correct.

Use an index instead of a letter like "A" or "B", because letters become fragile if answers are ever shuffled.

---

## stats

An object used to track the user's progress for that specific question.

Initial value:

"stats": {
  "shown": 0,
  "correct": 0,
  "wrong": 0
}

The fields mean:

shown
How many times this question appeared in training sessions.

correct
How many times the user answered this question correctly.

wrong
How many times the user answered this question incorrectly.

---

# Important note about persistence

The data/flashcards.json file contains the initial static question set.

The counters inside stats should start from zero.

During actual app usage, the app should track updated stats and progress locally.

Since this is a local browser-based app, the app should not rely on directly rewriting the original JSON file in the repository during normal usage.

Instead:

data/flashcards.json
= initial static question data

localStorage
= user progress, completed sessions, updated question statistics, and sampling cycle state

The app can initialize its local state from the JSON file.

After that, user progress should be saved locally in the browser.

This means the JSON provides the starting data, while localStorage stores the user's personal progress.

---

# App behavior

When the user opens the app, they should see a main dashboard.

The dashboard should show:

- total number of questions
- total number of completed sessions
- total number of answered questions
- overall percentage of correct answers
- previous training sessions
- button to start a new session with 10 questions
- button to start a new session with 15 questions
- link or button to view all questions and their statistics

---

# Training sessions

The user should be able to start a new training session.

Each session should contain either 10 or 15 questions.

During a session:

- show one question at a time
- show all possible answers
- allow the user to select one answer
- after the user confirms, show whether the answer was correct or wrong
- show the correct answer
- then allow the user to move to the next question

At the end of the session, show a result screen.

---

# Session results

At the end of each session, show:

- number of correct answers
- number of wrong answers
- total number of questions
- percentage of correct answers
- a question-by-question review

The review should show:

- question text
- answer selected by the user
- correct answer
- whether the user was correct or wrong

---

# Sampling logic

The app should not simply pick random questions from the full list every time.

I want a cycle-based random sampling system.

The desired behavior is:

1. When the first session starts, randomly select 10 or 15 questions from the full question set.
2. When the next session starts, randomly select questions that have not already appeared in the current sampling cycle.
3. Continue prioritizing unseen questions.
4. Once all questions have appeared at least once in the current cycle, reset the cycle.
5. After the reset, questions can be sampled again from the full set.

If there are not enough unused questions left to complete a session, the app should:

1. use the remaining unused questions from the current cycle
2. reset the cycle
3. fill the rest of the session by sampling from the new cycle

The sampling should remain random, but it should avoid repeating questions until the current cycle has been exhausted.

---

# Statistics update

When a question appears in a session, its shown counter should increase by 1.

When the user answers correctly, its correct counter should increase by 1.

When the user answers incorrectly, its wrong counter should increase by 1.

Example:

"stats": {
  "shown": 3,
  "correct": 2,
  "wrong": 1
}

This means:

- the question appeared 3 times
- the user answered correctly 2 times
- the user answered incorrectly 1 time

These statistics should be visible in the app.

---

# Question list page

The app should include a page showing all questions.

For each question, show:

- question ID
- question text
- answers
- correct answer
- number of times shown
- number of correct answers
- number of wrong answers
- percentage correct

It would be useful to sort or filter questions by:

- all questions
- never shown
- most answered incorrectly
- highest correct rate
- lowest correct rate

This does not need to be over-engineered. It just needs to help the user understand which questions need more practice.

---

# Session history

The app should keep a history of completed sessions.

Each session should save:

- session ID
- creation date
- completion date
- question IDs included in the session
- answers selected by the user
- number of correct answers
- number of wrong answers
- final score percentage

This history should be shown on the dashboard.

---

# Local persistence

The app should save user progress locally.

Use browser localStorage or another simple local persistence mechanism.

The saved local state should include:

- completed sessions
- question statistics
- sampling cycle state
- possibly the current unfinished session, if useful

The app should not require a server to save progress.

---

# Reset progress

The app should include a reset button.

Resetting progress should clear:

- session history
- question statistics
- sampling cycle state

It should not delete or modify the original data/flashcards.json file.

Ask for confirmation before resetting progress.

---

# First version priorities

The first working version should focus on:

- loading questions from data/flashcards.json
- using the simplified JSON structure
- starting sessions of 10 or 15 questions
- cycle-based random sampling
- answering questions one by one
- showing session results
- saving progress locally
- updating question statistics
- showing all questions and their statistics
- resetting progress

---

# Expected output

Generate a working local Node.js web app.

The repository should be easy to run with standard commands such as:

npm install
npm run dev

The code should be readable and not unnecessarily complex.

Avoid adding features that are not needed for the first version.