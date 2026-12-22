# Meowxie: Survive Till Friday

A short browser game: make your money last until Friday, and convince a suspicious cat banker before you spend.

## Run it locally

ES modules need a web server (opening `index.html` as a file won't work):

```
python -m http.server 8000
```

Then open http://localhost:8000. This serves the game only: `/api/cat` isn't available, so the labelled Offline cat answers.

To run with the AI, use the Vercel CLI (`vercel dev`) with `GEMINI_API_KEY` set in your environment. Never commit a key.

## Status

- The full game loop works: three days, meals, events, what-if preview, arguing, verdicts, Friday receipt and collapse.
- Meowxie's verdicts come from the Gemini API through one serverless function, `api/cat.js` (main model `gemini-3.5-flash-lite`, backup `gemini-3.1-flash-lite`; set with `GEMINI_MODEL` and `GEMINI_BACKUP_MODEL`). Plain code checks every verdict and controls all money, energy and score.
- If the AI fails or takes over six seconds, a clearly labelled "Offline cat" answers. See `SHORTCUTS.md`.

## Built with

- HTML, CSS and plain JavaScript modules. No libraries, no build step.
- Fonts: Press Start 2P and VT323, from Google Fonts.
- AI in the game: Google Gemini API (`generateContent`, structured JSON output).
- AI tools used to build it: Claude (Claude Code).

Planning docs are in `docs/`.
