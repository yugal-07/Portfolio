# Yugal Sunil Patil — Portfolio

A portfolio built with plain HTML, CSS, and JavaScript. The centerpiece is an
interactive 3D chessboard drawn to look like chalk and pencil on dark paper: drag to
look around, pick a piece to read its note, and lift it (or press Escape) to go
back. If WebGL is unavailable, the same notes fall back to plain text.

## Run locally

From this folder, start a local server:

```bash
python3 -m http.server 8123
```

Open [http://localhost:8123/en/](http://localhost:8123/en/) in a browser.

Check the 3D fallback guards and sketch wiring with:

```bash
node test/fallback.mjs
```
