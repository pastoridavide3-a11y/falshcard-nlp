// Application state.
//
// `cards` is the immutable question set loaded from data/flashcards.json.
// `state` is the user's progress, persisted in localStorage. The original JSON
// is never modified.

import { pickSessionQuestions } from './sampling.js';

const STORAGE_KEY = 'flashcard-nlp:v1';
const DATA_URL = '/data/flashcards.json';

let cards = [];
let state = null;

export async function loadCards() {
  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${DATA_URL}`);
  cards = await res.json();
  return cards;
}

export function getCards() {
  return cards;
}

export function getCardById(id) {
  return cards.find((c) => c.id === id);
}

function defaultState() {
  return {
    version: 1,
    stats: Object.fromEntries(cards.map((c) => [c.id, { shown: 0, correct: 0, wrong: 0 }])),
    sessions: [],
    cycleUsedIds: [],
    currentSession: null,
  };
}

export function loadState() {
  let loaded = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) loaded = JSON.parse(raw);
  } catch {
    loaded = null;
  }
  state = loaded || defaultState();
  // Make sure every card has a stats entry (e.g. if the question set grew).
  for (const c of cards) {
    if (!state.stats[c.id]) state.stats[c.id] = { shown: 0, correct: 0, wrong: 0 };
  }
  return state;
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getState() {
  return state;
}

export function startSession(size) {
  const allIds = cards.map((c) => c.id);
  const pick = pickSessionQuestions(allIds, state.cycleUsedIds, size);
  state.cycleUsedIds = pick.usedIds;
  state.currentSession = {
    id: 's_' + Date.now(),
    createdAt: new Date().toISOString(),
    questionIds: pick.questionIds,
    answers: {}, // questionId -> selected answer index
    index: 0,
  };
  save();
  return state.currentSession;
}

// Record the user's answer to the current question and update its statistics.
export function answerCurrent(questionId, selectedIndex) {
  const card = getCardById(questionId);
  const correct = selectedIndex === card.correctAnswerIndex;
  state.currentSession.answers[questionId] = selectedIndex;
  const st = state.stats[questionId];
  st.shown += 1;
  if (correct) st.correct += 1;
  else st.wrong += 1;
  save();
  return correct;
}

export function setCurrentIndex(i) {
  state.currentSession.index = i;
  save();
}

// Close out the current session, store it in history, and return the record.
export function finishSession() {
  const cs = state.currentSession;
  let correct = 0;
  for (const qid of cs.questionIds) {
    const card = getCardById(qid);
    if (cs.answers[qid] === card.correctAnswerIndex) correct += 1;
  }
  const total = cs.questionIds.length;
  const record = {
    id: cs.id,
    createdAt: cs.createdAt,
    completedAt: new Date().toISOString(),
    questionIds: cs.questionIds,
    answers: cs.answers,
    correct,
    wrong: total - correct,
    total,
    score: total ? Math.round((correct / total) * 100) : 0,
  };
  state.sessions.unshift(record);
  state.currentSession = null;
  save();
  return record;
}

// Clear all progress. Does not touch data/flashcards.json.
export function resetProgress() {
  state = defaultState();
  save();
}
