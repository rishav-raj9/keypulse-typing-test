/**
 * Word banks, quotes, code snippets, and text generation utilities
 * for the Typing Speed Test application.
 */

export const COMMON_WORDS = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it',
  'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this',
  'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or',
  'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so',
  'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when',
  'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people',
  'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than',
  'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back',
  'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'very',
  'should', 'need', 'much', 'before', 'right', 'too', 'mean', 'old', 'same', 'tell',
  'boy', 'follow', 'came', 'show', 'around', 'form', 'three', 'small', 'set', 'put',
  'end', 'does', 'another', 'large', 'must', 'big', 'high', 'such', 'turn', 'here',
  'why', 'ask', 'went', 'men', 'read', 'land', 'different', 'home', 'move', 'try',
  'kind', 'hand', 'picture', 'again', 'change', 'off', 'play', 'spell', 'air', 'away',
  'animal', 'house', 'point', 'page', 'letter', 'mother', 'answer', 'found', 'study', 'still',
  'learn', 'plant', 'cover', 'food', 'sun', 'four', 'between', 'state', 'keep', 'eye',
  'never', 'last', 'let', 'thought', 'city', 'tree', 'cross', 'farm', 'hard', 'start',
  'might', 'story', 'saw', 'far', 'sea', 'draw', 'left', 'late', 'run', 'while',
  'press', 'close', 'night', 'real', 'life', 'few', 'north', 'open', 'seem', 'together',
  'next', 'white', 'children', 'begin', 'got', 'walk', 'example', 'ease', 'paper', 'group',
  'always', 'music', 'those', 'both', 'mark', 'often', 'until', 'mile', 'river', 'car',
  'feet', 'care', 'second', 'book', 'carry', 'took', 'science', 'eat', 'room', 'friend',
  'began', 'idea', 'fish', 'mountain', 'stop', 'once', 'base', 'hear', 'horse', 'cut',
  'sure', 'watch', 'color', 'face', 'wood', 'main', 'enough', 'plain', 'girl', 'usual',
  'young', 'ready', 'above', 'ever', 'red', 'list', 'though', 'feel', 'talk', 'bird',
  'soon', 'body', 'dog', 'family', 'direct', 'pose', 'leave', 'song', 'measure', 'door',
  'product', 'black', 'short', 'numeral', 'class', 'wind', 'question', 'happen', 'complete', 'ship',
  'area', 'half', 'rock', 'order', 'fire', 'south', 'problem', 'piece', 'told', 'knew',
  'pass', 'since', 'top', 'whole', 'king', 'space', 'heard', 'best', 'hour', 'better',
  'true', 'during', 'hundred', 'five', 'remember', 'step', 'early', 'hold', 'west', 'ground',
  'interest', 'reach', 'fast', 'verb', 'sing', 'listen', 'six', 'table', 'travel', 'less',
  'morning', 'ten', 'simple', 'several', 'vowel', 'toward', 'war', 'lay', 'against', 'pattern',
  'slow', 'center', 'love', 'person', 'money', 'serve', 'appear', 'road', 'map', 'rain',
  'rule', 'govern', 'pull', 'cold', 'notice', 'voice', 'unit', 'power', 'town', 'fine',
  'certain', 'fly', 'fall', 'lead', 'cry', 'dark', 'machine', 'note', 'wait', 'plan',
  'figure', 'star', 'box', 'noun', 'field', 'rest', 'correct', 'able', 'pound', 'done',
  'beauty', 'drive', 'stood', 'contain', 'front', 'teach', 'week', 'final', 'gave', 'green',
  'quick', 'develop', 'ocean', 'warm', 'free', 'minute', 'strong', 'special', 'mind', 'behind',
  'clear', 'tail', 'produce', 'fact', 'street', 'inch', 'multiply', 'nothing', 'course', 'stay'
];

export const QUOTES = [
  {
    text: 'Simplicity is prerequisite for reliability. Before software can be reusable it first has to be usable.',
    source: 'Edsger W. Dijkstra & Ralph Johnson',
  },
  {
    text: 'The best way to predict the future is to invent it. You cannot wait for inspiration; you have to go after it with a club.',
    source: 'Alan Kay & Jack London',
  },
  {
    text: 'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    source: 'Martin Fowler',
  },
  {
    text: 'First, solve the problem. Then, write the code. Measuring programming progress by lines of code is like measuring aircraft building progress by weight.',
    source: 'John Johnson & Bill Gates',
  },
  {
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit built quietly through deliberate practice every single day.',
    source: 'Will Durant',
  },
  {
    text: 'Premature optimization is the root of all evil. Yet we should not pass up our opportunities in that critical three percent.',
    source: 'Donald Knuth',
  },
  {
    text: 'The real voyage of discovery consists not in seeking new landscapes, but in having new eyes and paying closer attention to the details.',
    source: 'Marcel Proust',
  },
  {
    text: 'Perfection is achieved, not when there is nothing more to add, but when there is nothing left to take away.',
    source: 'Antoine de Saint-Exupery',
  },
  {
    text: 'Talk is cheap. Show me the code. Every great developer you know got there by solving problems they were unqualified to solve until they actually did it.',
    source: 'Linus Torvalds & Patrick McKenzie',
  },
  {
    text: 'Attention is the rarest and purest form of generosity. When you slow down enough to read carefully, clarity follows naturally.',
    source: 'Simone Weil',
  },
  {
    text: 'Programs must be written for people to read, and only incidentally for machines to execute. Structure your thoughts before touching the keyboard.',
    source: 'Harold Abelson',
  },
  {
    text: 'Discipline equals freedom. Small daily improvements over time lead to stunning results that once seemed completely out of reach.',
    source: 'Jocko Willink & Robin Sharma',
  },
];

export const CODE_SNIPPETS = [
  {
    text: 'const debounce = (fn, delay = 250) => { let timer; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); }; };',
    source: 'JavaScript (debounce)',
  },
  {
    text: 'function binarySearch(nums, target) { let left = 0, right = nums.length - 1; while (left <= right) { const mid = (left + right) >> 1; if (nums[mid] === target) return mid; if (nums[mid] < target) left = mid + 1; else right = mid - 1; } return -1; }',
    source: 'JavaScript (binarySearch)',
  },
  {
    text: 'def group_by(items, key_fn): buckets = {}; for item in items: k = key_fn(item); buckets.setdefault(k, []).append(item); return buckets',
    source: 'Python (group_by)',
  },
  {
    text: 'async function fetchJson(url, options = {}) { const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options }); if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); }',
    source: 'JavaScript (fetchJson)',
  },
  {
    text: 'const clamp = (value, min, max) => Math.min(Math.max(value, min), max); const lerp = (start, end, t) => start + (end - start) * clamp(t, 0, 1);',
    source: 'JavaScript (math helpers)',
  },
  {
    text: 'SELECT user_id, COUNT(*) AS total_runs, ROUND(AVG(wpm), 1) AS avg_wpm FROM test_results WHERE accuracy >= 95 GROUP BY user_id ORDER BY avg_wpm DESC LIMIT 10;',
    source: 'SQL (leaderboard query)',
  },
  {
    text: 'type Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E }; const ok = <T>(value: T): Result<T> => ({ ok: true, value });',
    source: 'TypeScript (Result type)',
  },
  {
    text: 'from functools import lru_cache; @lru_cache(maxsize=None) def fib(n: int) -> int: return n if n < 2 else fib(n - 1) + fib(n - 2)',
    source: 'Python (memoized fibonacci)',
  },
];

const SENTENCE_ENDINGS = ['.', '.', '.', '!', '?'];
const MID_PUNCTUATION = [',', ',', ';', ':'];

function pickRandom(list, rng = Math.random) {
  return list[Math.floor(rng() * list.length)];
}

/**
 * Generates an array of words for Time or Words typing modes.
 * @param {number} count Number of tokens to generate.
 * @param {{ punctuation?: boolean, numbers?: boolean, rng?: () => number }} [options]
 * @returns {string[]}
 */
export function generateWordList(count = 50, options = {}) {
  const { punctuation = false, numbers = false, rng = Math.random } = options;
  const words = [];
  let capitalizeNext = punctuation;
  let lastWord = '';

  for (let i = 0; i < count; i++) {
    let token;

    if (numbers && rng() < 0.14) {
      const digits = rng() < 0.5 ? 2 : rng() < 0.8 ? 3 : 4;
      const min = Math.pow(10, digits - 1);
      const max = Math.pow(10, digits) - 1;
      token = String(Math.floor(min + rng() * (max - min + 1)));
    } else {
      do {
        token = pickRandom(COMMON_WORDS, rng);
      } while (token === lastWord && COMMON_WORDS.length > 1);
      lastWord = token;
    }

    if (punctuation) {
      if (capitalizeNext && /^[a-z]/.test(token)) {
        token = token[0].toUpperCase() + token.slice(1);
        capitalizeNext = false;
      }

      const roll = rng();
      if (i === count - 1) {
        token += '.';
      } else if (roll < 0.13) {
        token += pickRandom(SENTENCE_ENDINGS, rng);
        capitalizeNext = true;
      } else if (roll < 0.24) {
        token += pickRandom(MID_PUNCTUATION, rng);
      } else if (roll < 0.28 && token.length > 3 && !/^\d+$/.test(token)) {
        token = `"${token}"`;
      }
    }

    words.push(token);
  }

  return words;
}

/**
 * Returns a random quote object split into words, avoiding repeating the previous index.
 * @param {number} [excludeIndex]
 * @param {() => number} [rng]
 */
export function getRandomQuote(excludeIndex = -1, rng = Math.random) {
  let index = Math.floor(rng() * QUOTES.length);
  if (QUOTES.length > 1 && index === excludeIndex) {
    index = (index + 1) % QUOTES.length;
  }
  const quote = QUOTES[index];
  return {
    index,
    source: quote.source,
    words: quote.text.trim().split(/\s+/),
  };
}

/**
 * Returns a random code snippet object split into words, avoiding repeating the previous index.
 * @param {number} [excludeIndex]
 * @param {() => number} [rng]
 */
export function getRandomCodeSnippet(excludeIndex = -1, rng = Math.random) {
  let index = Math.floor(rng() * CODE_SNIPPETS.length);
  if (CODE_SNIPPETS.length > 1 && index === excludeIndex) {
    index = (index + 1) % CODE_SNIPPETS.length;
  }
  const snippet = CODE_SNIPPETS[index];
  return {
    index,
    source: snippet.source,
    words: snippet.text.trim().split(/\s+/),
  };
}
