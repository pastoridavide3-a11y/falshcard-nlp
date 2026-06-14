import { getCards, getState, startSession, resetProgress } from '../state.js';
import { pct, formatDate } from '../util.js';

export function renderDashboard(app) {
  const cards = getCards();
  const state = getState();

  const totalQuestions = cards.length;
  const completedSessions = state.sessions.length;
  let totalCorrect = 0;
  let totalAnswered = 0;
  for (const id in state.stats) {
    totalCorrect += state.stats[id].correct;
    totalAnswered += state.stats[id].correct + state.stats[id].wrong;
  }

  app.innerHTML = `
    <section class="stats-grid">
      <div class="stat"><span class="stat-value">${totalQuestions}</span><span class="stat-label">Questions</span></div>
      <div class="stat"><span class="stat-value">${completedSessions}</span><span class="stat-label">Sessions completed</span></div>
      <div class="stat"><span class="stat-value">${totalAnswered}</span><span class="stat-label">Answers given</span></div>
      <div class="stat"><span class="stat-value">${pct(totalCorrect, totalAnswered)}%</span><span class="stat-label">Overall correct</span></div>
    </section>

    ${
      state.currentSession
        ? `<div class="banner">You have a session in progress.
             <a class="btn btn-small" href="#/session">Resume</a></div>`
        : ''
    }

    <section class="actions">
      <button class="btn btn-primary" data-action="start" data-size="10">Start session · 10</button>
      <button class="btn btn-primary" data-action="start" data-size="15">Start session · 15</button>
      <a class="btn" href="#/questions">View all questions</a>
      <button class="btn btn-danger" data-action="reset">Reset progress</button>
    </section>

    <section class="history">
      <h2>Previous sessions</h2>
      ${
        completedSessions === 0
          ? `<p class="muted">No sessions yet. Start your first one above.</p>`
          : `<ul class="session-list">
              ${state.sessions
                .map(
                  (s) => `
                <li>
                  <a href="#/results/${encodeURIComponent(s.id)}">
                    <span class="session-date">${formatDate(s.completedAt)}</span>
                    <span class="session-score ${s.score >= 60 ? 'good' : 'bad'}">${s.score}%</span>
                    <span class="muted">${s.correct}/${s.total} correct</span>
                  </a>
                </li>`
                )
                .join('')}
            </ul>`
      }
    </section>
  `;

  app.querySelectorAll('[data-action="start"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startSession(Number(btn.dataset.size));
      location.hash = '#/session';
    });
  });

  app.querySelector('[data-action="reset"]').addEventListener('click', () => {
    const ok = confirm(
      'Reset all progress?\n\nThis clears your session history, question statistics, and sampling cycle. The original questions are not affected.'
    );
    if (ok) {
      resetProgress();
      renderDashboard(app);
    }
  });
}
