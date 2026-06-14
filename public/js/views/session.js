import {
  getState,
  getCardById,
  answerCurrent,
  setCurrentIndex,
  finishSession,
} from '../state.js';
import { escapeHtml } from '../util.js';

export function renderSession(app) {
  const cs = getState().currentSession;
  if (!cs) {
    location.hash = '#/';
    return;
  }

  const index = cs.index || 0;
  const total = cs.questionIds.length;
  const qid = cs.questionIds[index];
  const card = getCardById(qid);
  const alreadyAnswered = cs.answers[qid] !== undefined;

  app.innerHTML = `
    <section class="session">
      <div class="progress">Question ${index + 1} of ${total}</div>
      <h2 class="question">${escapeHtml(card.question)}</h2>
      <ul class="answers">
        ${card.answers
          .map(
            (ans, i) => `
          <li>
            <button class="answer" data-index="${i}" ${alreadyAnswered ? 'disabled' : ''}>
              ${escapeHtml(ans)}
            </button>
          </li>`
          )
          .join('')}
      </ul>
      <div class="session-footer">
        <button class="btn btn-primary" data-action="confirm" disabled>Confirm</button>
      </div>
    </section>
  `;

  const answerBtns = [...app.querySelectorAll('.answer')];
  const isLast = index + 1 >= total;
  let chosen = null;

  function reveal(selected) {
    answerBtns.forEach((btn, i) => {
      btn.disabled = true;
      if (i === card.correctAnswerIndex) btn.classList.add('correct');
      else if (i === selected) btn.classList.add('wrong');
    });

    const footer = app.querySelector('.session-footer');
    footer.innerHTML = `<button class="btn btn-primary" data-action="next">${
      isLast ? 'Finish session' : 'Next question'
    }</button>`;
    footer.querySelector('[data-action="next"]').addEventListener('click', () => {
      if (isLast) {
        const record = finishSession();
        location.hash = '#/results/' + encodeURIComponent(record.id);
      } else {
        setCurrentIndex(index + 1);
        renderSession(app);
      }
    });
  }

  // Resuming a question that was already answered (e.g. after a page refresh).
  if (alreadyAnswered) {
    reveal(cs.answers[qid]);
    return;
  }

  const confirmBtn = app.querySelector('[data-action="confirm"]');
  answerBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      chosen = Number(btn.dataset.index);
      answerBtns.forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      confirmBtn.disabled = false;
    });
  });

  confirmBtn.addEventListener('click', () => {
    if (chosen === null) return;
    answerCurrent(qid, chosen);
    reveal(chosen);
  });
}
