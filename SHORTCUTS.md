# SHORTCUTS.md: what is simplified or hard-coded

Everything here is a deliberate shortcut. If a judge asks "what is simplified?", this is the answer.

| Shortcut | Where | Why |
|---|---|---|
| The cat always answers as the **Offline cat** for now. No AI is connected yet, and every reply carries the "Offline cat" label | `src/cat.js` | The game loop was built first; `api/cat.js` comes next |
| Offline cat: RM10 or less is approved, above RM10 is bargained, trust doesn't change, canned lines only | `src/rules.js`, `src/data.js` | Fallback from ARCHITECTURE.md section 6 |
| Three fixed events, fixed prices, fixed energy and points | `src/data.js` | Keeps the balance tested (MEOWXIE.md section 6) |
| No saved progress. Refreshing restarts the run | `src/main.js` | A run takes minutes |
| Trust is kept between 0 and 100 | `src/rules.js` | The trust meter is full at 100 |
| Preview boxes for days already finished show "Done" | `src/main.js` | MEOWXIE.md section 8 marks them "done" |
| The assumption line under the preview only names what is still ahead (no gift line once Thursday is over, no line on Friday) | `src/main.js` | Keeps the line true on every day |
| Collapse screen: "what drained you most" is the biggest single energy cost that day or earlier. A skipped meal counts as the energy a cheap meal would have given | `src/rules.js` | Simple, explainable rule |
| Receipt: spending per day is shown as the coins of everything bought that day, capped at four | `src/rules.js` | DESIGN-SYSTEM.md allows at most four coins in a row |
| Receipt shows the worst excuse only (no "best excuse" line) | `src/main.js` | Follows DESIGN-SYSTEM.md 3.13 |
