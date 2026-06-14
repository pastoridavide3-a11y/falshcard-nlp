// Cycle-based random sampling.
//
// A "cycle" is one full pass over the question set: a question is not shown again
// until every question has appeared once, then the cycle resets. `usedIds` holds
// the questions already seen in the current cycle.
//
// These functions are pure (no DOM, no storage) so they can be unit-tested.

export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sampleN(pool, n, rng = Math.random) {
  return shuffle(pool, rng).slice(0, Math.max(0, Math.min(n, pool.length)));
}

/**
 * Choose the questions for a new session.
 *
 * @param {string[]} allIds      every question id
 * @param {string[]} usedIds     ids already seen in the current cycle
 * @param {number}   sessionSize 10 or 15
 * @param {() => number} rng      random source (injectable for tests)
 * @returns {{ questionIds: string[], usedIds: string[], cycleReset: boolean }}
 */
export function pickSessionQuestions(allIds, usedIds, sessionSize, rng = Math.random) {
  const usedSet = new Set(usedIds);
  const available = allIds.filter((id) => !usedSet.has(id));

  // Enough unseen questions remain in the current cycle.
  if (available.length >= sessionSize) {
    const picked = sampleN(available, sessionSize, rng);
    return {
      questionIds: picked,
      usedIds: [...usedIds, ...picked],
      cycleReset: false,
    };
  }

  // Not enough left: use every remaining unseen question, reset the cycle, and
  // top up the rest from the fresh cycle (excluding this session's questions so
  // none repeat within the same session).
  const remaining = available;
  const need = sessionSize - remaining.length;
  const remainingSet = new Set(remaining);
  const freshPool = allIds.filter((id) => !remainingSet.has(id));
  const fresh = sampleN(freshPool, need, rng);

  return {
    questionIds: shuffle([...remaining, ...fresh], rng),
    usedIds: fresh, // the new cycle has only seen the freshly sampled questions
    cycleReset: true,
  };
}
