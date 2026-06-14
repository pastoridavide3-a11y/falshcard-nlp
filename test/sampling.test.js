import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickSessionQuestions, sampleN } from '../public/js/sampling.js';

// Deterministic RNG (mulberry32) so tests are repeatable.
function rngFrom(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const ids = (n) => Array.from({ length: n }, (_, i) => 'q' + String(i + 1).padStart(3, '0'));

test('picks the requested number of unique questions', () => {
  const all = ids(20);
  const r = pickSessionQuestions(all, [], 10, rngFrom(1));
  assert.equal(r.questionIds.length, 10);
  assert.equal(new Set(r.questionIds).size, 10);
  assert.ok(r.questionIds.every((id) => all.includes(id)));
  assert.equal(r.cycleReset, false);
});

test('marks the picked questions as used in the cycle', () => {
  const all = ids(20);
  const r = pickSessionQuestions(all, [], 10, rngFrom(2));
  assert.deepEqual([...r.usedIds].sort(), [...r.questionIds].sort());
});

test('does not repeat questions until the cycle is exhausted', () => {
  const all = ids(20);
  let used = [];
  const seen = [];
  for (let i = 0; i < 4; i++) {
    const r = pickSessionQuestions(all, used, 5, rngFrom(10 + i));
    assert.equal(r.cycleReset, false);
    seen.push(...r.questionIds);
    used = r.usedIds;
  }
  assert.equal(seen.length, 20);
  assert.equal(new Set(seen).size, 20, 'every question appears exactly once per cycle');
});

test('resets the cycle and tops up from a fresh cycle when short', () => {
  const all = ids(20);
  const used = all.slice(0, 15); // only 5 left in the current cycle
  const r = pickSessionQuestions(all, used, 10, rngFrom(7));

  assert.equal(r.cycleReset, true);
  assert.equal(r.questionIds.length, 10);
  assert.equal(new Set(r.questionIds).size, 10, 'no duplicates within the session');
  for (const id of all.slice(15)) {
    assert.ok(r.questionIds.includes(id), 'leftover questions are used up first');
  }
  assert.equal(r.usedIds.length, 5, 'fresh cycle tracks only the newly sampled questions');
});

test('is deterministic for a given rng seed', () => {
  const all = ids(20);
  const a = pickSessionQuestions(all, [], 10, rngFrom(42));
  const b = pickSessionQuestions(all, [], 10, rngFrom(42));
  assert.deepEqual(a.questionIds, b.questionIds);
});

test('sampleN never returns more than the pool size', () => {
  assert.equal(sampleN(['a', 'b'], 5, rngFrom(1)).length, 2);
});
