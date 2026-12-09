/**
 * Pure metrics, accuracy, WPM, and consistency calculations
 * for the Typing Speed Test application.
 */

/**
 * Computes character-level breakdown between target words and user-typed strings.
 * @param {string[]} targetWords
 * @param {string[]} typedWords
 * @param {number} activeWordIndex Index of the currently active word (or targetWords.length if finished).
 * @param {boolean} isFinished Whether the test has concluded.
 * @returns {{
 *   correct: number,
 *   incorrect: number,
 *   extra: number,
 *   missed: number,
 *   correctSpaces: number,
 *   totalTypedWithSpaces: number,
 *   netCorrectChars: number
 * }}
 */
export function evaluateWords(targetWords, typedWords, activeWordIndex, isFinished = false) {
  let correct = 0;
  let incorrect = 0;
  let extra = 0;
  let missed = 0;
  let correctSpaces = 0;
  let totalTypedWithSpaces = 0;
  let netCorrectChars = 0;

  const limit = Math.min(
    targetWords.length,
    isFinished ? Math.max(activeWordIndex + 1, typedWords.length) : activeWordIndex + 1
  );

  for (let i = 0; i < limit; i++) {
    const target = targetWords[i] ?? '';
    const typed = typedWords[i] ?? '';
    const isSubmitted = i < activeWordIndex;

    // On an unfinished test, skip trailing untouched words
    if (!isSubmitted && typed.length === 0) {
      continue;
    }

    // If the test finished mid-word or before reaching remaining words,
    // only score words that have been submitted or actually typed into.
    if (isFinished && i > activeWordIndex && typed.length === 0) {
      continue;
    }

    const minLen = Math.min(target.length, typed.length);
    let wordHasError = false;

    for (let c = 0; c < minLen; c++) {
      if (typed[c] === target[c]) {
        correct++;
      } else {
        incorrect++;
        wordHasError = true;
      }
    }

    if (typed.length > target.length) {
      extra += typed.length - target.length;
      wordHasError = true;
    } else if (isSubmitted && typed.length < target.length) {
      missed += target.length - typed.length;
      wordHasError = true;
    }

    totalTypedWithSpaces += typed.length;
    if (isSubmitted) {
      totalTypedWithSpaces += 1; // spacebar submission
      if (!wordHasError) {
        correctSpaces += 1;
        netCorrectChars += target.length + 1;
      }
    } else if (!wordHasError) {
      // Active word with no errors so far gets credit for typed prefix
      netCorrectChars += typed.length;
    }
  }

  return {
    correct,
    incorrect,
    extra,
    missed,
    correctSpaces,
    totalTypedWithSpaces,
    netCorrectChars,
  };
}

/**
 * Calculates WPM given character count and elapsed milliseconds.
 * Standard typing convention: 1 word = 5 characters.
 * @param {number} chars
 * @param {number} elapsedMs
 * @returns {number}
 */
export function charsToWpm(chars, elapsedMs) {
  if (elapsedMs <= 0 || chars <= 0) return 0;
  const minutes = elapsedMs / 60000;
  return Math.round(chars / 5 / minutes);
}

/**
 * Calculates typing consistency (0-100%) from per-second raw WPM samples.
 * Uses 100 - coefficient of variation (%) clamped to [0, 100].
 * @param {number[]} samples
 * @returns {number}
 */
export function calculateConsistency(samples) {
  if (!Array.isArray(samples) || samples.length === 0) return 100;
  if (samples.length === 1) return samples[0] > 0 ? 100 : 0;

  const mean = samples.reduce((sum, val) => sum + val, 0) / samples.length;
  if (mean <= 0) return 0;

  const variance =
    samples.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / samples.length;
  const stdDev = Math.sqrt(variance);
  const cv = (stdDev / mean) * 100;

  return Math.max(0, Math.min(100, Math.round(100 - cv)));
}

/**
 * Calculates complete test metrics from current state.
 * @param {{
 *   targetWords: string[],
 *   typedWords: string[],
 *   activeWordIndex: number,
 *   elapsedMs: number,
 *   totalKeystrokes?: number,
 *   correctKeystrokes?: number,
 *   rawWpmSamples?: number[],
 *   isFinished?: boolean
 * }} params
 */
export function calculateMetrics({
  targetWords,
  typedWords,
  activeWordIndex,
  elapsedMs,
  totalKeystrokes,
  correctKeystrokes,
  rawWpmSamples = [],
  isFinished = false,
}) {
  const chars = evaluateWords(targetWords, typedWords, activeWordIndex, isFinished);
  const wpm = charsToWpm(chars.netCorrectChars, elapsedMs);
  const rawWpm = charsToWpm(chars.totalTypedWithSpaces, elapsedMs);

  let accuracy = 100;
  if (typeof totalKeystrokes === 'number' && totalKeystrokes > 0 && typeof correctKeystrokes === 'number') {
    accuracy = Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)));
  } else {
    const denominator = chars.correct + chars.incorrect + chars.extra + chars.missed;
    if (denominator > 0) {
      accuracy = Math.max(0, Math.min(100, Math.round((chars.correct / denominator) * 100)));
    }
  }

  const consistency = calculateConsistency(rawWpmSamples);

  return {
    wpm,
    rawWpm,
    accuracy,
    consistency,
    chars: {
      correct: chars.correct,
      incorrect: chars.incorrect,
      extra: chars.extra,
      missed: chars.missed,
    },
  };
}

/**
 * Builds a canonical key for storing Personal Best records by mode configuration.
 * @param {{ mode: string, timeLimit: number, wordLimit: number, punctuation: boolean, numbers: boolean }} config
 * @returns {string}
 */
export function getModeKey(config) {
  const mods = [];
  if (config.mode === 'time' || config.mode === 'words') {
    if (config.punctuation) mods.push('p');
    if (config.numbers) mods.push('n');
  }
  const modSuffix = mods.length > 0 ? `:${mods.join('')}` : '';

  if (config.mode === 'time') return `time:${config.timeLimit}${modSuffix}`;
  if (config.mode === 'words') return `words:${config.wordLimit}${modSuffix}`;
  return config.mode;
}
