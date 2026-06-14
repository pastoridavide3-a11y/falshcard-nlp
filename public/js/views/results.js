import { getState, getCardById } from '../state.js';
import { escapeHtml, formatDate } from '../util.js';

export function renderResults(app, id) {
  const session = getState().sessions.find((s) => s.id === id);
  if (!session) {
    location.hash = '#/';
    return;
  }

  app.innerHTML = `
    <section class="results">
      <h2>Session results</h2>
      <p class="muted">${formatDate(session.completedAt)}</p>

      <div class="stats-grid">
        <div class="stat"><span class="stat-value good">${session.correct}</span><span class="stat-label">Correct</span></div>
        <div class="stat"><span class="stat-value bad">${session.wrong}</span><span class="stat-label">Wrong</span></div>
        <div class="stat"><span class="stat-value">${session.total}</span><span class="stat-label">Total</span></div>
        <div class="stat"><span class="stat-value">${session.score}%</span><span class="stat-label">Score</span></div>
      </div>

      <h3>Review</h3>
      <ol class="review">
        ${session.questionIds
          .map((qid) => {
            const card = getCardById(qid);
            const selected = session.answers[qid];
            const ok = selected === card.correctAnswerIndex;
            return `
              <li class="review-item ${ok ? 'good' : 'bad'}">
                <p class="review-q">${escapeHtml(card.question)}</p>
                <p class="review-line"><span class="tag ${ok ? 'good' : 'bad'}">${
              ok ? '✓ Correct' : '✗ Wrong'
            }</span></p>
                <p class="review-line">Your answer: ${
                  selected === undefined ? '<em>none</em>' : escapeHtml(card.answers[selected])
                }</p>
                ${
                  ok
                    ? ''
                    : `<p class="review-line">Correct answer: ${escapeHtml(
                        card.answers[card.correctAnswerIndex]
                      )}</p>`
                }
              </li>`;
          })
          .join('')}
      </ol>
    </section>
  `;
}
