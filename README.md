# KeyPulse — Typing Speed Test

A fast, zero-dependency typing speed test web application built with vanilla HTML, CSS, and ES modules.

## Features

- **Multiple Modes**:
  - **Time**: `15s`, `30s`, `60s`, `120s` (with dynamic word generation)
  - **Words**: `10`, `25`, `50`, `100`
  - **Quote**: Curated quotes with attribution
  - **Code**: JavaScript, TypeScript, Python, and SQL snippets
- **Modifiers**: Toggleable `@ punctuation` and `# numbers` for Time and Words modes.
- **Typing Engine**: Smooth gliding caret, 3-line auto-scrolling viewport, error highlighting, `Ctrl`/`Alt` + `Backspace` word deletion, `Tab` + `Enter` / `Esc` quick restart, and `CAPS LOCK` warning.
- **Detailed Analytics**: Net WPM, Raw WPM, keystroke Accuracy, Consistency score, character breakdown (`correct / incorrect / extra / missed`), and an interactive SVG performance timeline chart.
- **Themes & Audio**: 4 built-in themes (`Obsidian Amber`, `Paper Ink`, `Nordic Slate`, `Terminal Phosphor`), optional Web Audio API tactile keyclicks, Personal Best tracking, and recent test history stored in `localStorage`.

## Running Locally

Because the app uses ES modules (`<script type="module">`), serve it over HTTP:

```bash
npm start
# or
python -m http.server 8123
```

Then open `http://localhost:8123` (or the port printed by `serve`) in your browser.

## Running Tests

```bash
npm test
```
