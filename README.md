# Meowxie: Survive Till Friday

**You have a small budget, three days, and a suspicious AI cat who controls your money. Convince her before you spend.**

**Play it:** https://meowxie.vercel.app (runs in the browser, no login)

Built for LARPATHON on 22 December 2026.

## The real problem

Students like us rarely go broke in one big purchase. The money goes in small "it's not that much" moments, until the week feels impossible. Budgeting apps tell you afterwards. Meowxie stops you before you pay and makes you say why.

## How to play

1. **Eat** to keep your energy up.
2. **Tap a choice** to see what it does to your week. Red days mean you run out.
3. **Type your reason.** Meowxie approves it, refuses it or offers something cheaper.
4. **Survive three days** without your energy hitting zero.

Each run starts on today's real weekday, with 21 events across the week. You can set your own budget and currency, and on the first two days you can type in anything you're tempted to buy.

## How the AI works

- The player's typed reason, the event, trust level and past excuses go to the Gemini API through one serverless function, `api/cat.js`.
- Gemini judges the reason, replies in character and flags repeated excuses.
- **Plain code controls all money, energy and scoring**, and checks every verdict before using it.
- The main model is `gemini-3.5-flash-lite`, with `gemini-3.1-flash-lite` as a backup.
- If the AI fails or takes over eight seconds, a clearly labelled "Offline cat" answers.

What is simplified or hard-coded is listed in [SHORTCUTS.md](SHORTCUTS.md).

## Run it locally

```
python -m http.server 8000
```

Then open http://localhost:8000. This serves the game only, so the Offline cat answers.

To run it with the AI, use `vercel dev` with these environment variables. Never commit a key.

| Name | Needed | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Your Gemini API key |
| `GEMINI_MODEL` | No | Main model |
| `GEMINI_BACKUP_MODEL` | No | Backup model |

## Built with

HTML, CSS and plain JavaScript modules, hosted on Vercel. No libraries and no build step.

## AI tools and credits

- **Planning, code and video editing:** Claude and Claude Code
- **Demo video:** Google Flow for the opening animation, Piper for the AI voice
- **Art:** cat images made with AI image tools; backgrounds generated with code
- **Music:** "Cats Meow" by sweetfinger, from Pixabay (Pixabay Content License)
- **Fonts:** Jersey 15 and Pixelify Sans, Google Fonts (SIL Open Font License)

Planning docs are in [docs/](docs/).
