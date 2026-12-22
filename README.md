# Meowxie: Survive Till Friday

A short browser game: make your money last three days, starting on today's weekday, and convince a suspicious cat banker before you spend. A Tuesday start means surviving till Friday.

## Run it locally

ES modules need a web server (opening `index.html` as a file won't work):

```
python -m http.server 8000
```

Then open http://localhost:8000. This serves the game only: `/api/cat` isn't available, so the labelled Offline cat answers.

To run with the AI, use the Vercel CLI (`vercel dev`) with `GEMINI_API_KEY` set in your environment. Never commit a key.

## Status

- The full game loop works: three days in a row from today's weekday, 21 weekday events, meals, what-if preview, arguing, verdicts, receipt and collapse.
- Players set their own budget and currency (USD, EUR, GBP, INR, MYR, SGD, IDR, CAD, AUD). Prices scale with the budget; this is not a currency conversion.
- "How it works" on the start screen, a "?" help panel on the meal, event and verdict screens, an in-game phone message for each event, and "Remind me tomorrow", which saves a calendar file.
- Meowxie's verdicts come from the Gemini API through one serverless function, `api/cat.js` (main model `gemini-3.5-flash-lite`, backup `gemini-3.1-flash-lite`; set with `GEMINI_MODEL` and `GEMINI_BACKUP_MODEL`). Plain code checks every verdict and controls all money, energy and score.
- If the AI fails or takes over eight seconds, a clearly labelled "Offline cat" answers. See `SHORTCUTS.md`.

## Built with

- HTML, CSS and plain JavaScript modules. No libraries, no build step.
- Fonts: Jersey 15 and Pixelify Sans, from Google Fonts (SIL Open Font License).
- AI in the game: Google Gemini API (`generateContent`, structured JSON output).
- AI tools used to build it: Claude (Claude Code).

## Credits

- Music: "Cats Meow" by sweetfinger, from Pixabay (Pixabay Content License).
- Fonts: Jersey 15 and Pixelify Sans, Google Fonts, SIL Open Font License.
- Art: the cat images and backgrounds in `assets/` were made with AI image tools.

Planning docs are in `docs/`.
