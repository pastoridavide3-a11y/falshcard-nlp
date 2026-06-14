import { getCards, getState } from '../state.js';
import { escapeHtml, pct } from '../util.js';

const FILTERS = {
  all: { label: 'All questions', keep: () => true, sort: (a, b) => a.id.localeCompare(b.id) },
  never: { label: 'Never shown', keep: (q) => q.shown === 0, sort: (a, b) => a.id.localeCompare(b.id) },
  wrong: { label: 'Most answered incorrectly', keep: () => true, sort: (a, b) => b.wrong - a.wrong },
  highest: { label: 'Highest correct rate', keep: (q) => q.shown > 0, sort: (a, b) => b.rate - a.rate },
  lowest: { label: 'Lowest correct rate', keep: (q) => q.shown > 0, sort: (a, b) => a.rate - b.rate },
};

// Module-level so the choice survives re-renders within a visit.
let activeFilter = 'all';

export function renderQuestions(app) {
  const state = getState();

  const rows = getCards().map((card) => {
    const st = state.stats[card.id] || { shown: 0, correct: 0, wrong: 0 };
    return { ...card, ...st, rate: pct(st.correct, st.shown) };
  });

  const filter = FILTERS[activeFilter];
  const visible = rows.filter(filter.keep).sort(filter.sort);

  app.innerHTML = `
    <section class="questions">
      <div class="questions-head">
        <h2>All questions</h2>
        <label class="filter">Show:
          <select id="filter">
            ${Object.entries(FILTERS)
              .map(
                ([key, f]) =>
                  `<option value="${key}" ${key === activeFilter ? 'selected' : ''}>${f.label}</option>`
              )
              .join('')}
          </select>
        </label>
      </div>
      <p class="muted">${visible.length} question(s)</p>

      <ul class="qlist">
        ${visible
          .map(
            (q) => `
          <li class="qcard">
            <div class="qcard-head"><span class="qid">${escapeHtml(q.id)}</span> ${escapeHtml(
              q.question
            )}</div>
            <ul class="qanswers">
              ${q.answers
                .map(
                  (a, i) =>
                    `<li class="${i === q.correctAnswerIndex ? 'correct' : ''}">${escapeHtml(a)}</li>`
                )
                .join('')}
            </ul>
            <div class="qstats">
              <span>shown ${q.shown}</span>
              <span class="good">✓ ${q.correct}</span>
              <span class="bad">✗ ${q.wrong}</span>
              <span>${q.shown ? q.rate + '%' : '—'} correct</span>
            </div>
          </li>`
          )
          .join('')}
      </ul>
    </section>
  `;

  app.querySelector('#filter').addEventListener('change', (e) => {
    activeFilter = e.target.value;
    renderQuestions(app);
  });
}
