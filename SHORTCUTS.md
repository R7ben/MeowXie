# SHORTCUTS.md: what is simplified or hard-coded

Everything here is a deliberate shortcut. If a judge asks "what is simplified?", this is the answer.

| Shortcut | Where | Why |
|---|---|---|
| When the AI fails, is slow (over 8 seconds) or returns a bad reply, the **Offline cat** answers with a canned line and the "Offline cat" label | `src/cat.js` | Keeps the run playable; labelled so it is never passed off as AI |
| Per-visitor limit is in memory on each server instance (60 requests per 10 minutes per IP). It resets when the instance restarts | `api/cat.js` | Basic limit is enough tonight (ARCHITECTURE.md section 8). Also set a quota limit with the provider |
| If the main model has no valid reply after 1.5 seconds, or fails sooner with 429, 500, 503 or an unusable reply, the same request goes to a backup model; the first valid reply wins and the other is cancelled. Two calls at most, inside a 7.5-second total. Failures log only their type and Google's status code | `api/cat.js` | The main model is sometimes slow or returns a temporary 503 |
| The JSON schema uses the word "none" instead of null for `remembered_day`; the server turns it back into null | `api/cat.js` | Avoids relying on nullable types in the schema |
| An AI reply that contains a digit is replaced by the canned line for its verdict | `src/rules.js` | The cat's replies contain no digits (D22) |
| `package.json` exists only to set `"type": "module"`, so the function can import prices from `src/data.js`. No dependencies | `package.json` | One source of truth for prices |
| Offline cat: 10 units or less is approved, above that is bargained, trust doesn't change, canned lines only | `src/rules.js`, `src/data.js` | Fallback from ARCHITECTURE.md section 6 |
| Three fixed events, fixed prices, fixed energy and points | `src/data.js` | Keeps the balance tested (MEOWXIE.md section 6) |
| No saved progress. Refreshing restarts the run | `src/main.js` | A run takes minutes |
| Trust is kept between 0 and 100 | `src/rules.js` | The trust meter is full at 100 |
| Preview boxes for days already finished show "Done" | `src/main.js` | MEOWXIE.md section 8 marks them "done" |
| The assumption line under the preview only names what is still ahead (no sharing line once day 2 is over, no line on day 3) | `src/main.js` | Keeps the line true on every day |
| The start day is read once, from the device's local date, when Start is pressed. A run that goes past midnight keeps its days | `src/main.js` | Simple and predictable |
| Every weekday uses the same three slot numbers; only the words change | `src/data.js` | Keeps the tested balance on every start day (D29) |
| Money on screen is game units x budget / 35, rounded for display. It is a scale, not a currency conversion; exchange rates are never used | `src/money.js` | Same balance for every budget (D31) |
| The currency is guessed from the browser's language region (for example en-IN gives INR); anything not in the list gives USD | `src/money.js` | No location access needed |
| The AI sees prices as a rounded percentage of the starting budget | `api/cat.js` | No currency to confuse it (D32) |
| Help lines for each choice are built from its coins and energy, not written by hand | `src/main.js` | Always matches the data, and never names the best answer |
| The reminder uses the device's local clock time with no time zone, lasts 15 minutes and alerts at its start | `src/remind.js` | Rings at the chosen time wherever the player is |
| Collapse screen: "What drained you?" lists the long days, then every skipped meal and tiring choice in order; the last one is marked "The last of it" | `src/main.js` | Simple, explainable list |
| Receipt: spending per day is shown as the coins of everything bought that day, capped at four | `src/rules.js` | DESIGN-SYSTEM.md allows at most four coins in a row |
| Receipt shows the worst excuse only (no "best excuse" line) | `src/main.js` | Follows DESIGN-SYSTEM.md 3.13 |
