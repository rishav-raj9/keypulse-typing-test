import test from 'node:test';
import assert from 'node:assert/strict';

import {
  evaluateWords,
  charsToWpm,
  calculateConsistency,
  calculateMetrics,
  getModeKey,
} from '../src/metrics.js';

import {
  generateWordList,
  getRandomQuote,
  getRandomCodeSnippet,
} from '../src/words.js';

test('charsToWpm computes standard 5-char WPM accurately', () => {
  // 300 chars in 60 seconds = 60 words / 1 min = 60 WPM
  assert.equal(charsToWpm(300, 60000), 60);
  // 150 chars in 30 seconds = 60 WPM
  assert.equal(charsToWpm(150, 30000), 60);
  assert.equal(charsToWpm(0, 30000), 0);
  assert.equal(charsToWpm(100, 0), 0);
});

test('evaluateWords scores perfect words, typos, extra chars, and missed chars', () => {
  const target = ['hello', 'world', 'code'];
  const typed = ['hello', 'worxd', 'co']; // word 0 exact, word 1 1 incorrect, word 2 2 missed

  const res = evaluateWords(target, typed, 3, true);
  assert.equal(res.correct, 5 + 4 + 2); // 11
  assert.equal(res.incorrect, 1);
  assert.equal(res.extra, 0);
  assert.equal(res.missed, 2);
  // Only word 0 is completely clean: 5 chars + 1 space = 6 netCorrectChars
  assert.equal(res.netCorrectChars, 6);
});

test('evaluateWords credits extra typed characters as extra errors', () => {
  const target = ['fast'];
  const typed = ['fasttt'];
  const res = evaluateWords(target, typed, 0, true);

  assert.equal(res.correct, 4);
  assert.equal(res.extra, 2);
  assert.equal(res.netCorrectChars, 0);
});

test('calculateConsistency computes coefficient-of-variation score', () => {
  assert.equal(calculateConsistency([60, 60, 60, 60]), 100);
  assert.equal(calculateConsistency([0, 0, 0]), 0);
  const varied = calculateConsistency([40, 80]);
  assert.ok(varied > 50 && varied < 80, `expected varied consistency between 50 and 80, got ${varied}`);
});

test('calculateMetrics combines keystroke accuracy and WPM', () => {
  const metrics = calculateMetrics({
    targetWords: ['alpha', 'beta', 'gamma'],
    typedWords: ['alpha', 'beta', 'gamma'],
    activeWordIndex: 2,
    elapsedMs: 15000, // 0.25 min
    totalKeystrokes: 20,
    correctKeystrokes: 18,
    rawWpmSamples: [64, 68, 66],
    isFinished: true,
  });

  // alpha (5+1) + beta (4+1) + gamma (5) = 16 chars => 16 / 5 / 0.25 = 12.8 -> 13 WPM
  assert.equal(metrics.wpm, 13);
  assert.equal(metrics.accuracy, 90);
  assert.equal(metrics.chars.correct, 14);
  assert.equal(metrics.chars.incorrect, 0);
  assert.ok(metrics.consistency >= 95);
});

test('getModeKey builds canonical PB keys', () => {
  assert.equal(getModeKey({ mode: 'time', timeLimit: 30, wordLimit: 25, punctuation: false, numbers: false }), 'time:30');
  assert.equal(getModeKey({ mode: 'time', timeLimit: 60, wordLimit: 25, punctuation: true, numbers: true }), 'time:60:pn');
  assert.equal(getModeKey({ mode: 'words', timeLimit: 30, wordLimit: 50, punctuation: true, numbers: false }), 'words:50:p');
  assert.equal(getModeKey({ mode: 'quote', timeLimit: 30, wordLimit: 25, punctuation: true, numbers: true }), 'quote');
});

test('generateWordList generates requested count with optional punctuation and numbers', () => {
  const plain = generateWordList(25);
  assert.equal(plain.length, 25);
  assert.ok(plain.every((w) => typeof w === 'string' && w.length > 0));

  const enriched = generateWordList(30, { punctuation: true, numbers: true });
  assert.equal(enriched.length, 30);
  assert.ok(/^[A-Z0-9"]/.test(enriched[0]), 'first word should be capitalized or numeric/quoted');
  assert.ok(enriched[enriched.length - 1].endsWith('.'), 'last word should end with period');
});

test('getRandomQuote and getRandomCodeSnippet avoid immediate repeats', () => {
  const q = getRandomQuote(0, () => 0);
  assert.equal(q.index, 1);
  assert.ok(q.words.length > 5);

  const c = getRandomCodeSnippet(0, () => 0);
  assert.equal(c.index, 1);
  assert.ok(c.words.length > 5);
});
