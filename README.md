# Meowxie: Survive Till Friday

A short browser game: make your money last until Friday, and convince a suspicious cat banker before you spend.

## Run it locally

ES modules need a web server (opening `index.html` as a file won't work):

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Status

- The full game loop works: three days, meals, events, what-if preview, arguing, verdicts, Friday receipt and collapse.
- **No AI is connected yet.** Every verdict comes from the clearly labelled "Offline cat" fallback. See `SHORTCUTS.md`.

## Built with

- HTML, CSS and plain JavaScript modules. No libraries, no build step.
- Fonts: Press Start 2P and VT323, from Google Fonts.
- AI tools used to build it: Claude (Claude Code).

Planning docs are in `docs/`.
