# Paste as Miro sticky notes

A small web page that turns a list into separate [Miro](https://miro.com) sticky notes, one per line.

**Use it online: <https://chatw.ch/files/miro-paste-as-sticky.html>**

1. Type or paste your lines.
2. Click **Copy for Miro**.
3. Paste (Cmd+V) onto your Miro board.

Everything runs in your browser. Nothing is sent anywhere.

## How it works

Pasting plain lines into Miro makes one text block. Miro turns a two-column table into a grid of sticky notes, so the page copies your lines as such a table, with an empty second column.

`miro-sticky-clipboard.js` holds this logic. It has no dependencies, so you can use it in your own page:

```js
MiroStickyClipboard.copyLinesAsStickyNotes(["First note", "Second note"]);
```

Call it from a click handler, because browsers only allow copying after a user action.

## Run it yourself

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## License

MIT, see [LICENSE](LICENSE).
