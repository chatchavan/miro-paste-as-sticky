## About This Project

A small browser tool that converts lines of text into Miro sticky notes via
the clipboard. It replicates the exact clipboard formats Apple Numbers
produces for a 2-column selection (a `text/plain` TSV table and a `text/html`
`<table>`, both with an empty 2nd column) — Miro's paste handler recognizes
that shape as a grid of sticky notes rather than a single text block.

## Key Directories

- [index.html](index.html) — demo page: textarea + "Copy for Miro" button.
- [miro-sticky-clipboard.js](miro-sticky-clipboard.js) — the reusable logic,
  with no dependency on `index.html`'s markup.

## Standards

- Keep `miro-sticky-clipboard.js` framework-free and dependency-free so it
  can be dropped into any project unmodified.
- Clipboard writes must use `document.execCommand('copy')` inside a
  synchronous `copy` event listener, not the async `navigator.clipboard.write`
  API — the latter has been unreliable across browsers/sandboxes for
  multi-format (`text/plain` + `text/html`) payloads in testing.

## Common Commands

Serve the demo locally (the Clipboard API requires `http://`/`https://`, not
`file://`):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/index.html`.

## Using `miro-sticky-clipboard.js` in another program

The file works both as a plain `<script>` (exposes `window.MiroStickyClipboard`)
and as a CommonJS module (`module.exports`). It must run in a browser context
(uses `document`, `window`) — not Node without a DOM shim.

**Script tag:**

```html
<script src="miro-sticky-clipboard.js"></script>
<script>
  button.addEventListener("click", () => {
    const lines = ["First sticky", "Second sticky", "Third sticky"];
    const ok = MiroStickyClipboard.copyLinesAsStickyNotes(lines);
    // ok === true means the clipboard now holds a Miro-pasteable grid.
  });
</script>
```

**Bundler / CommonJS:**

```js
const { copyLinesAsStickyNotes } = require("./miro-sticky-clipboard.js");

button.addEventListener("click", () => {
  copyLinesAsStickyNotes(["First sticky", "Second sticky"]);
});
```

**API:**

- `copyLinesAsStickyNotes(lines: string[]): boolean` — builds the payload for
  `lines` and copies it in one call. Call this synchronously from within a
  user-gesture handler (e.g. a `click` listener) — it will not work from an
  `async` callback, `setTimeout`, or any handler not directly triggered by
  user input.
- `buildClipboardPayload(lines: string[]): {text: string, html: string}` —
  builds the payloads without copying, for callers that want to inspect them
  or write to the clipboard themselves.
- `copyPlainAndHtml(text: string, html: string): boolean` — lower-level copy
  primitive, for callers with their own HTML/text generation.

**Constraints to keep in mind when integrating:**

- Each entry in `lines` becomes one sticky note; empty/whitespace-only lines
  should be filtered out by the caller before calling (see `index.html` for
  an example: `raw.split("\n").map(l => l.trimEnd()).filter(l => l.length > 0)`).
- A single-line array will not be recognized by Miro as a sticky-note grid
  (Miro needs at least 2 columns' worth of structure) — this library always
  emits a 2nd, empty column to satisfy that.
