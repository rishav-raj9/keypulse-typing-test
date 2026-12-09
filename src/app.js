import { generateWordList, getRandomQuote, getRandomCodeSnippet } from './words.js';
import { calculateMetrics, getModeKey } from './metrics.js';
import { soundEngine } from './sound.js';
import { renderPerformanceChart } from './chart.js';

const STORAGE_KEYS = {
  PREFS: 'keypulse_prefs_v1',
  PBS: 'keypulse_pbs_v1',
  HISTORY: 'keypulse_history_v1',
};

const TIME_OPTIONS = [15, 30, 60, 120];
const WORD_OPTIONS = [10, 25, 50, 100];
const MAX_EXTRA_CHARS = 10;
const MAX_HISTORY_ITEMS = 50;

const state = {
  mode: 'time', // 'time' | 'words' | 'quote' | 'code'
  timeLimit: 30,
  wordLimit: 25,
  punctuation: false,
  numbers: false,
  theme: 'obsidian',
  sound: false,

  status: 'idle', // 'idle' | 'running' | 'finished'
  targetWords: [],
  typedWords: [],
  activeWordIndex: 0,
  sourceLabel: '',
  lastQuoteIndex: -1,
  lastCodeIndex: -1,

  startTime: 0,
  endTime: 0,
  timerId: null,
  lastRecordedSecond: 0,
  errorsThisSecond: 0,
  timeline: [],
  totalKeystrokes: 0,
  correctKeystrokes: 0,
  caretIdleTimer: null,
  tabArmedUntil: 0,
};

// DOM references
const els = {
  body: document.body,
  brandHome: document.getElementById('brand-home'),
  headerPbValue: document.getElementById('header-pb-value'),
  soundToggle: document.getElementById('sound-toggle'),
  historyBtn: document.getElementById('history-btn'),
  themeSelect: document.getElementById('theme-select'),

  configBar: document.getElementById('config-bar'),
  modifierGroup: document.getElementById('modifier-group'),
  modifierDivider: document.getElementById('modifier-divider'),
  submodeDivider: document.getElementById('submode-divider'),
  submodeGroup: document.getElementById('submode-group'),

  typingStage: document.getElementById('typing-stage'),
  hudCounter: document.getElementById('hud-counter'),
  liveWpm: document.getElementById('live-wpm'),
  liveAcc: document.getElementById('live-acc'),
  capsWarning: document.getElementById('caps-warning'),
  sourceCaption: document.getElementById('source-caption'),
  typingBox: document.getElementById('typing-box'),
  hiddenInput: document.getElementById('hidden-input'),
  wordsViewport: document.getElementById('words-viewport'),
  wordsTrack: document.getElementById('words-track'),
  caret: document.getElementById('caret'),
  focusOverlay: document.getElementById('focus-overlay'),
  restartBtn: document.getElementById('restart-btn'),

  resultsStage: document.getElementById('results-stage'),
  resModeTag: document.getElementById('res-mode-tag'),
  resPbBadge: document.getElementById('res-pb-badge'),
  resWpm: document.getElementById('res-wpm'),
  resAcc: document.getElementById('res-acc'),
  resRaw: document.getElementById('res-raw'),
  resConsistency: document.getElementById('res-consistency'),
  resChars: document.getElementById('res-chars'),
  resTime: document.getElementById('res-time'),
  perfChart: document.getElementById('perf-chart'),
  nextTestBtn: document.getElementById('next-test-btn'),
  repeatTestBtn: document.getElementById('repeat-test-btn'),

  historyModal: document.getElementById('history-modal'),
  historyList: document.getElementById('history-list'),
  closeHistoryBtn: document.getElementById('close-history-btn'),
  clearHistoryBtn: document.getElementById('clear-history-btn'),
};

// Storage helpers
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or private-mode errors
  }
}

function loadPreferences() {
  const prefs = readStorage(STORAGE_KEYS.PREFS, {});
  if (prefs.mode && ['time', 'words', 'quote', 'code'].includes(prefs.mode)) {
    state.mode = prefs.mode;
  }
  if (TIME_OPTIONS.includes(prefs.timeLimit)) state.timeLimit = prefs.timeLimit;
  if (WORD_OPTIONS.includes(prefs.wordLimit)) state.wordLimit = prefs.wordLimit;
  state.punctuation = Boolean(prefs.punctuation);
  state.numbers = Boolean(prefs.numbers);
  if (prefs.theme && ['obsidian', 'paper', 'nordic', 'phosphor'].includes(prefs.theme)) {
    state.theme = prefs.theme;
  }
  state.sound = Boolean(prefs.sound);
}

function savePreferences() {
  writeStorage(STORAGE_KEYS.PREFS, {
    mode: state.mode,
    timeLimit: state.timeLimit,
    wordLimit: state.wordLimit,
    punctuation: state.punctuation,
    numbers: state.numbers,
    theme: state.theme,
    sound: state.sound,
  });
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  els.themeSelect.value = theme;
}

function updateSoundButton() {
  soundEngine.setEnabled(state.sound);
  els.soundToggle.setAttribute('aria-pressed', String(state.sound));
}

function updateHeaderPB() {
  const pbs = readStorage(STORAGE_KEYS.PBS, {});
  const key = getModeKey(state);
  const pb = pbs[key];
  els.headerPbValue.textContent = pb ? `${pb.wpm} WPM` : '—';
}

function formatModeLabel() {
  if (state.mode === 'time') {
    const mods = [
      state.punctuation ? 'punctuation' : '',
      state.numbers ? 'numbers' : '',
    ].filter(Boolean);
    return `time ${state.timeLimit}s${mods.length ? ` · ${mods.join(' + ')}` : ''}`;
  }
  if (state.mode === 'words') {
    const mods = [
      state.punctuation ? 'punctuation' : '',
      state.numbers ? 'numbers' : '',
    ].filter(Boolean);
    return `words ${state.wordLimit}${mods.length ? ` · ${mods.join(' + ')}` : ''}`;
  }
  return state.mode;
}

// Toolbar rendering
function renderConfigToolbar() {
  const showMods = state.mode === 'time' || state.mode === 'words';
  els.modifierGroup.classList.toggle('hidden', !showMods);
  els.modifierDivider.classList.toggle('hidden', !showMods);

  els.modifierGroup.querySelectorAll('[data-mod]').forEach((btn) => {
    const mod = btn.dataset.mod;
    btn.setAttribute('aria-pressed', String(Boolean(state[mod])));
  });

  els.configBar.querySelectorAll('[data-mode]').forEach((btn) => {
    const isActive = btn.dataset.mode === state.mode;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  els.submodeGroup.innerHTML = '';
  if (state.mode === 'time') {
    els.submodeGroup.classList.remove('hidden');
    els.submodeDivider.classList.remove('hidden');
    TIME_OPTIONS.forEach((sec) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cfg-btn${state.timeLimit === sec ? ' active' : ''}`;
      btn.textContent = `${sec}s`;
      btn.addEventListener('click', () => {
        state.timeLimit = sec;
        savePreferences();
        renderConfigToolbar();
        startNewTest();
      });
      els.submodeGroup.appendChild(btn);
    });
  } else if (state.mode === 'words') {
    els.submodeGroup.classList.remove('hidden');
    els.submodeDivider.classList.remove('hidden');
    WORD_OPTIONS.forEach((count) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cfg-btn${state.wordLimit === count ? ' active' : ''}`;
      btn.textContent = String(count);
      btn.addEventListener('click', () => {
        state.wordLimit = count;
        savePreferences();
        renderConfigToolbar();
        startNewTest();
      });
      els.submodeGroup.appendChild(btn);
    });
  } else {
    els.submodeGroup.classList.add('hidden');
    els.submodeDivider.classList.add('hidden');
  }

  updateHeaderPB();
}

// Word generation & DOM rendering
function generateTestContent() {
  state.sourceLabel = '';
  if (state.mode === 'time') {
    state.targetWords = generateWordList(90, {
      punctuation: state.punctuation,
      numbers: state.numbers,
    });
  } else if (state.mode === 'words') {
    state.targetWords = generateWordList(state.wordLimit, {
      punctuation: state.punctuation,
      numbers: state.numbers,
    });
  } else if (state.mode === 'quote') {
    const quote = getRandomQuote(state.lastQuoteIndex);
    state.lastQuoteIndex = quote.index;
    state.targetWords = quote.words;
    state.sourceLabel = `— ${quote.source}`;
  } else if (state.mode === 'code') {
    const snippet = getRandomCodeSnippet(state.lastCodeIndex);
    state.lastCodeIndex = snippet.index;
    state.targetWords = snippet.words;
    state.sourceLabel = `Snippet: ${snippet.source}`;
  }
}

function createWordElement(word, wordIndex) {
  const wordEl = document.createElement('div');
  wordEl.className = 'word';
  wordEl.dataset.index = String(wordIndex);

  for (let i = 0; i < word.length; i++) {
    const span = document.createElement('span');
    span.className = 'letter';
    span.textContent = word[i];
    wordEl.appendChild(span);
  }
  return wordEl;
}

function renderAllWords() {
  els.wordsTrack.innerHTML = '';
  els.wordsTrack.classList.toggle('code-mode', state.mode === 'code');
  els.wordsTrack.style.transform = 'translateY(0px)';

  const fragment = document.createDocumentFragment();
  state.targetWords.forEach((word, idx) => {
    fragment.appendChild(createWordElement(word, idx));
  });
  els.wordsTrack.appendChild(fragment);

  if (state.sourceLabel) {
    els.sourceCaption.textContent = state.sourceLabel;
    els.sourceCaption.classList.remove('hidden');
  } else {
    els.sourceCaption.classList.add('hidden');
  }
}

function syncWordElement(wordIndex) {
  const wordEl = els.wordsTrack.children[wordIndex];
  if (!wordEl) return;

  const target = state.targetWords[wordIndex] ?? '';
  const typed = state.typedWords[wordIndex] ?? '';
  const isSubmitted = wordIndex < state.activeWordIndex;

  // Rebuild letter classes & extra letters efficiently
  const baseLetters = target.length;

  // Remove stale extra spans
  while (wordEl.children.length > baseLetters) {
    wordEl.removeChild(wordEl.lastElementChild);
  }

  let hasError = false;
  for (let i = 0; i < baseLetters; i++) {
    const letterEl = wordEl.children[i];
    if (i < typed.length) {
      if (typed[i] === target[i]) {
        letterEl.className = 'letter correct';
      } else {
        letterEl.className = 'letter incorrect';
        hasError = true;
      }
    } else {
      letterEl.className = 'letter';
      if (isSubmitted) {
        hasError = true;
      }
    }
  }

  // Append extra characters beyond target length
  if (typed.length > baseLetters) {
    hasError = true;
    for (let i = baseLetters; i < typed.length; i++) {
      const extraEl = document.createElement('span');
      extraEl.className = 'letter extra';
      extraEl.textContent = typed[i];
      wordEl.appendChild(extraEl);
    }
  }

  wordEl.classList.toggle('has-error', isSubmitted && hasError);
}

function appendMoreWordsIfNeeded() {
  if (state.mode !== 'time') return;
  if (state.targetWords.length - state.activeWordIndex > 35) return;

  const extra = generateWordList(45, {
    punctuation: state.punctuation,
    numbers: state.numbers,
  });
  const startIdx = state.targetWords.length;
  state.targetWords.push(...extra);

  const fragment = document.createDocumentFragment();
  extra.forEach((word, offset) => {
    fragment.appendChild(createWordElement(word, startIdx + offset));
  });
  els.wordsTrack.appendChild(fragment);
}

function updateCaretAndScroll() {
  const activeWordEl = els.wordsTrack.children[state.activeWordIndex];
  if (!activeWordEl) return;

  const typed = state.typedWords[state.activeWordIndex] ?? '';
  const letterIndex = typed.length;
  const lineH = activeWordEl.offsetHeight || 42;

  let caretX;
  const caretBaseY = activeWordEl.offsetTop + Math.max(4, Math.round((lineH - 28) / 2));

  if (letterIndex < activeWordEl.children.length) {
    const letterEl = activeWordEl.children[letterIndex];
    caretX = activeWordEl.offsetLeft + letterEl.offsetLeft;
  } else {
    caretX = activeWordEl.offsetLeft + activeWordEl.offsetWidth;
  }

  // Keep active line on row 2 once user passes row 2
  const scrollOffset =
    activeWordEl.offsetTop >= lineH * 2 ? activeWordEl.offsetTop - lineH : 0;

  els.wordsTrack.style.transform = `translateY(-${scrollOffset}px)`;
  els.caret.style.transform = `translate(${caretX}px, ${caretBaseY - scrollOffset}px)`;
}

function markCaretActive() {
  els.caret.classList.remove('idle');
  clearTimeout(state.caretIdleTimer);
  state.caretIdleTimer = setTimeout(() => {
    els.caret.classList.add('idle');
  }, 550);
}

function updateHud() {
  const elapsedMs = state.status === 'running' ? performance.now() - state.startTime : 0;

  if (state.mode === 'time') {
    const remaining =
      state.status === 'running'
        ? Math.max(0, Math.ceil((state.timeLimit * 1000 - elapsedMs) / 1000))
        : state.timeLimit;
    els.hudCounter.textContent = String(remaining);
  } else {
    const doneCount = Math.min(state.activeWordIndex, state.targetWords.length);
    els.hudCounter.textContent = `${doneCount}/${state.targetWords.length}`;
  }

  if (state.status === 'running' && elapsedMs > 250) {
    const metrics = calculateMetrics({
      targetWords: state.targetWords,
      typedWords: state.typedWords,
      activeWordIndex: state.activeWordIndex,
      elapsedMs,
      totalKeystrokes: state.totalKeystrokes,
      correctKeystrokes: state.correctKeystrokes,
      isFinished: false,
    });
    els.liveWpm.textContent = String(metrics.wpm);
    els.liveAcc.textContent = `${metrics.accuracy}%`;
  } else {
    els.liveWpm.textContent = '0';
    els.liveAcc.textContent = '100%';
  }
}

// Test lifecycle
function resetStateForWords(reuseCurrentWords = false) {
  clearInterval(state.timerId);
  state.timerId = null;

  state.status = 'idle';
  state.activeWordIndex = 0;
  state.startTime = 0;
  state.endTime = 0;
  state.lastRecordedSecond = 0;
  state.errorsThisSecond = 0;
  state.timeline = [];
  state.totalKeystrokes = 0;
  state.correctKeystrokes = 0;

  if (!reuseCurrentWords || state.targetWords.length === 0) {
    generateTestContent();
  }
  state.typedWords = new Array(state.targetWords.length).fill('');

  els.body.classList.remove('is-typing');
  els.resultsStage.classList.add('hidden');
  els.typingStage.classList.remove('hidden');

  renderAllWords();
  updateHud();
  els.caret.classList.add('idle');
  els.hiddenInput.value = '';
  focusTypingInput();

  requestAnimationFrame(() => {
    updateCaretAndScroll();
  });
}

function startNewTest() {
  resetStateForWords(false);
}

function repeatSameTest() {
  resetStateForWords(true);
}

function beginRun() {
  if (state.status !== 'idle') return;
  state.status = 'running';
  state.startTime = performance.now();
  state.lastRecordedSecond = 0;
  els.body.classList.add('is-typing');

  state.timerId = setInterval(() => {
    if (state.status !== 'running') return;
    const now = performance.now();
    const elapsedMs = now - state.startTime;
    const wholeSec = Math.floor(elapsedMs / 1000);

    if (wholeSec > state.lastRecordedSecond) {
      for (let s = state.lastRecordedSecond + 1; s <= wholeSec; s++) {
        const snap = calculateMetrics({
          targetWords: state.targetWords,
          typedWords: state.typedWords,
          activeWordIndex: state.activeWordIndex,
          elapsedMs: s * 1000,
          totalKeystrokes: state.totalKeystrokes,
          correctKeystrokes: state.correctKeystrokes,
          isFinished: false,
        });
        state.timeline.push({
          second: s,
          wpm: snap.wpm,
          rawWpm: snap.rawWpm,
          errors: state.errorsThisSecond,
        });
        state.errorsThisSecond = 0;
      }
      state.lastRecordedSecond = wholeSec;
    }

    updateHud();

    if (state.mode === 'time' && elapsedMs >= state.timeLimit * 1000) {
      finishTest();
    }
  }, 100);
}

function finishTest() {
  if (state.status === 'finished') return;
  state.status = 'finished';
  state.endTime = performance.now();
  clearInterval(state.timerId);
  state.timerId = null;
  els.body.classList.remove('is-typing');

  const rawElapsedMs = Math.max(500, state.endTime - state.startTime);
  const effectiveElapsedMs =
    state.mode === 'time' ? state.timeLimit * 1000 : rawElapsedMs;

  // Ensure final fractional second is represented in timeline if short or mid-second
  const finalSec = Math.max(1, Math.round(effectiveElapsedMs / 1000));
  if (state.timeline.length === 0 || state.timeline[state.timeline.length - 1].second < finalSec) {
    const endSnap = calculateMetrics({
      targetWords: state.targetWords,
      typedWords: state.typedWords,
      activeWordIndex: state.activeWordIndex,
      elapsedMs: effectiveElapsedMs,
      totalKeystrokes: state.totalKeystrokes,
      correctKeystrokes: state.correctKeystrokes,
      isFinished: true,
    });
    state.timeline.push({
      second: finalSec,
      wpm: endSnap.wpm,
      rawWpm: endSnap.rawWpm,
      errors: state.errorsThisSecond,
    });
    state.errorsThisSecond = 0;
  }

  const rawSamples = state.timeline.map((pt) => pt.rawWpm);
  const finalMetrics = calculateMetrics({
    targetWords: state.targetWords,
    typedWords: state.typedWords,
    activeWordIndex: state.activeWordIndex,
    elapsedMs: effectiveElapsedMs,
    totalKeystrokes: state.totalKeystrokes,
    correctKeystrokes: state.correctKeystrokes,
    rawWpmSamples: rawSamples,
    isFinished: true,
  });

  soundEngine.playComplete();

  // Check & persist Personal Best + History
  const modeKey = getModeKey(state);
  const pbs = readStorage(STORAGE_KEYS.PBS, {});
  const prevPb = pbs[modeKey]?.wpm ?? 0;
  const isNewPb = finalMetrics.wpm > 0 && finalMetrics.wpm > prevPb;

  if (isNewPb) {
    pbs[modeKey] = {
      wpm: finalMetrics.wpm,
      accuracy: finalMetrics.accuracy,
      date: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.PBS, pbs);
  }
  updateHeaderPB();

  const history = readStorage(STORAGE_KEYS.HISTORY, []);
  history.unshift({
    modeLabel: formatModeLabel(),
    wpm: finalMetrics.wpm,
    rawWpm: finalMetrics.rawWpm,
    accuracy: finalMetrics.accuracy,
    consistency: finalMetrics.consistency,
    durationSec: Number((effectiveElapsedMs / 1000).toFixed(1)),
    date: new Date().toISOString(),
  });
  writeStorage(STORAGE_KEYS.HISTORY, history.slice(0, MAX_HISTORY_ITEMS));

  // Populate Results Screen
  els.resModeTag.textContent = formatModeLabel();
  els.resPbBadge.classList.toggle('hidden', !isNewPb);
  els.resWpm.textContent = String(finalMetrics.wpm);
  els.resAcc.textContent = `${finalMetrics.accuracy}%`;
  els.resRaw.textContent = String(finalMetrics.rawWpm);
  els.resConsistency.textContent = `${finalMetrics.consistency}%`;
  els.resChars.textContent = `${finalMetrics.chars.correct} / ${finalMetrics.chars.incorrect} / ${finalMetrics.chars.extra} / ${finalMetrics.chars.missed}`;
  els.resTime.textContent = `${(effectiveElapsedMs / 1000).toFixed(1)}s`;

  els.typingStage.classList.add('hidden');
  els.resultsStage.classList.remove('hidden');

  renderPerformanceChart(els.perfChart, state.timeline);
}

// Typing input mechanics
function handleCharacter(ch) {
  if (state.status === 'finished') return;
  if (state.status === 'idle') beginRun();

  markCaretActive();

  if (ch === ' ') {
    const currentTyped = state.typedWords[state.activeWordIndex] ?? '';
    if (currentTyped.length === 0) return; // Prevent accidental leading space skip

    const target = state.targetWords[state.activeWordIndex] ?? '';
    state.totalKeystrokes++;
    if (currentTyped === target) {
      state.correctKeystrokes++;
      soundEngine.playClick(false);
    } else {
      state.errorsThisSecond++;
      soundEngine.playClick(true);
    }

    const finishedIdx = state.activeWordIndex;
    state.activeWordIndex++;
    syncWordElement(finishedIdx);

    if (state.mode !== 'time' && state.activeWordIndex >= state.targetWords.length) {
      finishTest();
      return;
    }

    appendMoreWordsIfNeeded();
    updateCaretAndScroll();
    updateHud();
    return;
  }

  const target = state.targetWords[state.activeWordIndex] ?? '';
  const currentTyped = state.typedWords[state.activeWordIndex] ?? '';
  if (currentTyped.length >= target.length + MAX_EXTRA_CHARS) return;

  const nextTyped = currentTyped + ch;
  state.typedWords[state.activeWordIndex] = nextTyped;

  const charPos = nextTyped.length - 1;
  const isCorrectChar = charPos < target.length && ch === target[charPos];
  state.totalKeystrokes++;
  if (isCorrectChar) {
    state.correctKeystrokes++;
    soundEngine.playClick(false);
  } else {
    state.errorsThisSecond++;
    soundEngine.playClick(true);
  }

  syncWordElement(state.activeWordIndex);
  updateCaretAndScroll();
  updateHud();

  // Auto-finish in finite-text modes when the last word is typed accurately
  if (
    state.mode !== 'time' &&
    state.activeWordIndex === state.targetWords.length - 1 &&
    nextTyped === target
  ) {
    finishTest();
  }
}

function handleBackspace(deleteWholeWord = false) {
  if (state.status === 'finished') return;
  markCaretActive();

  const idx = state.activeWordIndex;
  const currentTyped = state.typedWords[idx] ?? '';

  if (currentTyped.length > 0) {
    state.typedWords[idx] = deleteWholeWord ? '' : currentTyped.slice(0, -1);
    syncWordElement(idx);
    soundEngine.playClick(false);
  } else if (idx > 0) {
    // Allow stepping back into previous word only if it was imperfect
    const prevTarget = state.targetWords[idx - 1] ?? '';
    const prevTyped = state.typedWords[idx - 1] ?? '';
    if (prevTyped !== prevTarget) {
      state.activeWordIndex = idx - 1;
      if (deleteWholeWord) {
        state.typedWords[idx - 1] = '';
      }
      syncWordElement(idx - 1);
      soundEngine.playClick(false);
    }
  }

  updateCaretAndScroll();
  updateHud();
}

// Focus management
function focusTypingInput() {
  if (state.status === 'finished') return;
  if (!els.historyModal.classList.contains('hidden')) return;
  els.hiddenInput.focus({ preventScroll: true });
  els.typingBox.classList.add('focused');
  els.focusOverlay.classList.add('hidden');
}

function renderHistoryModal() {
  const history = readStorage(STORAGE_KEYS.HISTORY, []);
  if (history.length === 0) {
    els.historyList.innerHTML =
      '<div class="history-empty">No completed tests yet. Finish a test to log your progress!</div>';
    return;
  }

  const rows = history
    .map((entry) => {
      const dateStr = new Date(entry.date).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      return `
        <tr>
          <td class="mode-col">${escapeHtml(entry.modeLabel)}</td>
          <td class="wpm-col">${entry.wpm}</td>
          <td>${entry.rawWpm}</td>
          <td>${entry.accuracy}%</td>
          <td>${entry.consistency}%</td>
          <td class="date-col">${escapeHtml(dateStr)}</td>
        </tr>
      `;
    })
    .join('');

  els.historyList.innerHTML = `
    <table class="history-table">
      <thead>
        <tr>
          <th>Mode</th>
          <th>WPM</th>
          <th>Raw</th>
          <th>Acc</th>
          <th>Cons</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Event wiring
function bindEvents() {
  // Brand & Restart actions
  els.brandHome.addEventListener('click', startNewTest);
  els.brandHome.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      startNewTest();
    }
  });
  els.restartBtn.addEventListener('click', startNewTest);
  els.nextTestBtn.addEventListener('click', startNewTest);
  els.repeatTestBtn.addEventListener('click', repeatSameTest);

  // Mode & Modifier buttons
  els.modifierGroup.querySelectorAll('[data-mod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mod = btn.dataset.mod;
      state[mod] = !state[mod];
      savePreferences();
      renderConfigToolbar();
      startNewTest();
    });
  });

  els.configBar.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.mode;
      savePreferences();
      renderConfigToolbar();
      startNewTest();
    });
  });

  // Theme & Sound
  els.themeSelect.addEventListener('change', (e) => {
    applyTheme(e.target.value);
    savePreferences();
  });

  els.soundToggle.addEventListener('click', () => {
    state.sound = !state.sound;
    updateSoundButton();
    savePreferences();
    if (state.sound) soundEngine.playClick(false);
  });

  // History Modal
  els.historyBtn.addEventListener('click', () => {
    renderHistoryModal();
    els.historyModal.classList.remove('hidden');
  });

  els.closeHistoryBtn.addEventListener('click', () => {
    els.historyModal.classList.add('hidden');
    focusTypingInput();
  });

  els.historyModal.addEventListener('click', (e) => {
    if (e.target === els.historyModal) {
      els.historyModal.classList.add('hidden');
      focusTypingInput();
    }
  });

  els.clearHistoryBtn.addEventListener('click', () => {
    writeStorage(STORAGE_KEYS.HISTORY, []);
    writeStorage(STORAGE_KEYS.PBS, {});
    updateHeaderPB();
    renderHistoryModal();
  });

  // Typing box focus/blur
  els.typingBox.addEventListener('click', focusTypingInput);
  els.focusOverlay.addEventListener('click', focusTypingInput);

  els.hiddenInput.addEventListener('focus', () => {
    els.typingBox.classList.add('focused');
    els.focusOverlay.classList.add('hidden');
  });

  els.hiddenInput.addEventListener('blur', () => {
    els.typingBox.classList.remove('focused');
    if (state.status === 'running') {
      els.focusOverlay.classList.remove('hidden');
    }
  });

  // Input capture from hidden input (works on desktop + mobile)
  els.hiddenInput.addEventListener('input', () => {
    const val = els.hiddenInput.value;
    els.hiddenInput.value = '';
    if (!val) return;
    for (const ch of val) {
      if (ch === '\n' || ch === '\r') continue;
      handleCharacter(ch);
    }
  });

  els.hiddenInput.addEventListener('keydown', (e) => {
    if (typeof e.getModifierState === 'function') {
      els.capsWarning.classList.toggle('hidden', !e.getModifierState('CapsLock'));
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      handleBackspace(e.ctrlKey || e.altKey || e.metaKey);
    }
  });

  // Global keyboard shortcuts & auto-focus when typing
  document.addEventListener('keydown', (e) => {
    if (typeof e.getModifierState === 'function') {
      els.capsWarning.classList.toggle('hidden', !e.getModifierState('CapsLock'));
    }

    const modalOpen = !els.historyModal.classList.contains('hidden');
    if (e.key === 'Escape') {
      if (modalOpen) {
        els.historyModal.classList.add('hidden');
        focusTypingInput();
        return;
      }
      e.preventDefault();
      startNewTest();
      return;
    }

    if (modalOpen) return;

    // Tab + Enter quick restart
    if (e.key === 'Tab') {
      e.preventDefault();
      state.tabArmedUntil = performance.now() + 1500;
      return;
    }
    if (e.key === 'Enter' && performance.now() <= state.tabArmedUntil) {
      e.preventDefault();
      state.tabArmedUntil = 0;
      startNewTest();
      return;
    }

    // Auto-focus typing input if user starts typing anywhere on the typing stage
    if (
      state.status !== 'finished' &&
      document.activeElement !== els.hiddenInput &&
      document.activeElement !== els.themeSelect &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      e.key.length === 1
    ) {
      focusTypingInput();
    }
  });

  // Re-align caret & scroll smoothly on window resize
  window.addEventListener('resize', () => {
    if (state.status !== 'finished') {
      updateCaretAndScroll();
    }
  });
}

function init() {
  loadPreferences();
  applyTheme(state.theme);
  updateSoundButton();
  renderConfigToolbar();
  bindEvents();
  startNewTest();
}

init();
