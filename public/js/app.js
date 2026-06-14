// Tiny hash-based router. Each view renders into #app.

import { loadCards, loadState } from './state.js';
import { renderDashboard } from './views/dashboard.js';
import { renderSession } from './views/session.js';
import { renderResults } from './views/results.js';
import { renderQuestions } from './views/questions.js';

// A contextual "back to dashboard" button lives in the sticky top bar, so
// navigation stays visible no matter how far the page is scrolled.
function setTopNav(hash) {
  const onSubPage =
    hash === '/session' || hash === '/questions' || hash.startsWith('/results/');
  document.getElementById('topnav').innerHTML = onSubPage
    ? '<a class="btn btn-small" href="#/">← Back to dashboard</a>'
    : '';
}

function router() {
  const app = document.getElementById('app');
  const hash = location.hash.slice(1) || '/';
  setTopNav(hash);

  if (hash.startsWith('/results/')) {
    return renderResults(app, decodeURIComponent(hash.slice('/results/'.length)));
  }
  switch (hash) {
    case '/session':
      return renderSession(app);
    case '/questions':
      return renderQuestions(app);
    default:
      return renderDashboard(app);
  }
}

async function main() {
  const app = document.getElementById('app');
  try {
    await loadCards();
    loadState();
  } catch (err) {
    app.innerHTML = `<p class="error">Could not load questions: ${err.message}</p>`;
    return;
  }
  window.addEventListener('hashchange', router);
  router();
}

main();
