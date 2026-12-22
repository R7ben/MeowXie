# ARCHITECTURE.md: structure and boundaries

**Rule for the agent:** keep it this simple. If something looks too basic, check section 8 before "fixing" it.

---

## 1. Shape

```
Browser                                Vercel                    AI provider
index.html + style.css + src/*.js  ->  api/cat.js (holds key) -> model
 all game state and rules          <-  checked JSON           <- JSON reply
```

- The browser owns the game.
- The server function has one job: ask the AI for a verdict and return clean JSON.
- The API key never reaches the browser.

---

## 2. Stack

| Part | Choice | Why |
|---|---|---|
| Interface | HTML, CSS, JavaScript modules | Buttons, text and a cat. No build step to break |
| Libraries | None | DESIGN-SYSTEM.md covers the look; CSS covers the motion |
| Fonts | Jersey 15 and Pixelify Sans (bold) from Google Fonts (D23) | Pixel look, one link tag |
| Hosting | Vercel | Serves the files and the function together |
| Server | One serverless function, Node.js | Only needed to hide the key |
| AI | Gemini API: `gemini-3.5-flash-lite`, with `gemini-3.1-flash-lite` as backup (D21) | Provider sits in one file, so it can be swapped |
| Database | None | Nothing needs saving |

**Before writing `api/cat.js`, read the provider's current official docs** for the endpoint, model name and JSON output option. Don't write them from memory.

---

## 3. Folder map

```
/
├── index.html          All three screens
├── style.css           Tokens first, then components
├── src/
│   ├── data.js         Days, prices, points, canned lines
│   ├── rules.js        Pure game maths
│   ├── cat.js          Calls /api/cat, 8-second limit, fallback
│   ├── sprite.js       Picks the cat image for a pose; black or ginger cat
│   ├── music.js        Music track and the spinning disc
│   ├── money.js        Budget and currency display (D31)
│   ├── remind.js       "Remind me tomorrow" calendar file (D35)
│   └── main.js         State, rendering, clicks
├── assets/
│   ├── bg-*.png        Backgrounds: day, night, win, lost
│   ├── cats/           Black and ginger cat, five poses each (PNG)
│   └── music/          cats-meow.mp3
├── api/
│   └── cat.js          AI call, input check, output check
├── docs/               RULES, PRD, MEOWXIE, ARCHITECTURE, DESIGN-SYSTEM
├── README.md
├── SHORTCUTS.md
├── .env.example        Variable names only, no values
└── .gitignore          Includes .env and .env.*, but not .env.example
```

| File | Belongs here | Never here |
|---|---|---|
| `data.js` | Every price, energy change, point value and canned line | Logic |
| `rules.js` | Pure functions: apply choice, end day, preview, final verdict, score | Page access, network calls |
| `cat.js` (browser) | Fetch, timeout, picking the fallback | Prices, balances |
| `main.js` | State, drawing, event handlers, help panel | Hard-coded game numbers |
| `money.js` | Budget, currency, region guess, money formatting | Game maths |
| `remind.js` | Builds and saves the reminder calendar file | Notification permission |
| `api/cat.js` | Key, prompt, provider call, validation | Balances or score |
| `style.css` | Tokens and components from DESIGN-SYSTEM.md | Values that aren't in that file |

---

## 4. Data model

### Conventions
| Thing | Rule |
|---|---|
| Money | Whole game units as an integer; a run starts with 35. Never a decimal. The screen shows units x budget / 35 in the player's currency (`money.js`, D31) |
| Energy, trust, points | Integers |
| Fixed options | Set values from the lists below, never free text |
| Names in code | `camelCase` in the browser, `snake_case` in the AI's JSON |
| Time | Not stored. If a timestamp is ever needed, use UTC ISO 8601 |
| Player text | Up to 200 characters, trimmed, shown with `textContent` only |

### Fixed values
```js
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']; // Date.getDay() order
const SLOTS   = ['mistake', 'social', 'limit'];   // day 1, 2, 3 of every run (D29)
const PHASES  = ['start', 'meal', 'event', 'waiting', 'verdict', 'result', 'won', 'lost'];
const VERDICT = ['approve', 'bargain', 'refuse'];
const QUALITY = ['good', 'weak'];
const MOOD    = ['suspicious', 'pleased', 'furious'];
```

### State (one object, in memory)
```js
{
  phase: 'start',
  startWeekday: 2,          // device's weekday when Start was pressed (D27)
  days: ['Tuesday', 'Wednesday', 'Thursday'],
  dayIndex: 0,
  money: 35, energy: 40, trust: 50, points: 0,
  selectedChoiceId: null,
  lockedChoiceIds: [],      // refused or declined today
  currentVerdict: null,     // { verdict, reasonQuality, reply, rememberedDay, offline }
  history: [],              // { day, eventId, choiceId, choice, reason, verdict, reasonQuality }
  ledger: []                // { day, id, role, label, money, energy }
}
```

### Choice (in `data.js`)
```js
// Numbers come from SLOT_STATS, words from the weekday's event. Ids are "<eventId>.<role>".
{ id: 'overslept.full', role: 'full', label: 'Taxi', price: 14, energy: 0, points: 20, coins: 3,
  cheaperId: 'overslept.cheap' }   // null if nothing is cheaper
```

| Choice | Price | Coins shown | Cheaper option |
|---|---|---|---|
| Normal meal | 9 | 2 | none |
| Cheap meal | 5 | 1 | none |
| Taxi (was Grab) | 14 | 3 | bus |
| Bus | 3 | 1 | none |
| Full gift | 20 | 4 | shared gift |
| Shared gift | 10 | 2 | none |
| Club event | 6 | 1 | none |
| Free choices | 0 | the word "Free" | none |

All other numbers come from MEOWXIE.md sections 6 and 7.

### Order of a day
1. Meal applies.
2. Event choice applies.
3. Take 20 energy.
4. If energy is 0 or less, go to `lost`.
5. If it's the run's third day, go to `won`. Otherwise start the next day and clear `lockedChoiceIds`.

---

## 5. `/api/cat` contract

`POST`, JSON. Request and reply formats are in MEOWXIE.md section 9.

| Check on the way in | If it fails |
|---|---|
| Method is POST | 405 |
| Body is under 4 KB | 413 |
| `reason` is 1 to 200 characters after trimming | 400 |
| `day` is a weekday, `event_id` is that weekday's event, `choice_id` is one of its paid choices (D30) | 400 |
| `history` has at most 6 items, each checked the same way | 400 |

| Check on the way out | If it fails |
|---|---|
| Valid JSON | 502 |
| `verdict` and `reason_quality` are allowed values | 502 |
| `reply` is text, cut to 200 characters | 502 if missing |
| `remembered_day` is in `history` | Set it to `null` |

- Look prices up on the server from the choice. Don't trust a price sent by the browser.
- `rules.js` then applies the "Code has the final say" table in MEOWXIE.md.
- Don't log what players type. Log only the failure type and Google's status code (D19).

### Environment variables
| Name | Purpose |
|---|---|
| `GEMINI_API_KEY` | Secret. Set in Vercel only |
| `GEMINI_MODEL` | Main model. Default `gemini-3.5-flash-lite` |
| `GEMINI_BACKUP_MODEL` | Backup model. Default `gemini-3.1-flash-lite` |

---

## 6. Integrations and failure modes

| What fails | What the player sees | What the code does |
|---|---|---|
| Main model slow (no valid reply after 1.5 seconds), or fails sooner with 429, 500, 503 or an unusable reply | Usually nothing | Send the same request to the backup model. Use the first valid reply and cancel the other; if one fails, keep waiting for the other. Two calls at most, same output checks for both (D21) |
| No valid reply within 7.5 seconds on the server, or 8 seconds in the browser | Offline cat | Cancel the requests, use the fallback |
| AI returns bad JSON | Offline cat | Function returns 502, browser uses the fallback |
| Rate limit or quota reached | Offline cat | Covered by the backup model above. Then the fallback |
| Key missing or wrong | Offline cat | Function returns 500 without details |
| Player offline | Offline cat | Fetch error uses the fallback |
| Google Fonts blocked | Plain sans-serif text | Font stack falls back |
| Double tap on Argue | One request | Button is disabled while waiting |
| Page refreshed | Start screen | Accepted, see section 8 |

Fallback verdict: price of 10 units or less is approved, above that is bargained. Trust doesn't change. Always show the "Offline cat" label.

---

## 7. Performance budget

| Item | Limit |
|---|---|
| Our HTML, CSS and JavaScript together | 100 KB uncompressed (about 92 KB now) |
| Libraries | 0 |
| Images | 14 PNG files, about 350 KB in all. Coins, icons and paws are inline SVG |
| Music | One MP3, about 2.1 MB. Loaded only when it plays (`preload="none"`), after the Start tap |
| Game usable on a normal phone connection | Under 2 seconds |
| Response to a tap | Under 100 ms, except the AI |
| AI reply | 7.5-second limit on the server, 8-second hard limit in the browser |
| AI calls per run | About 3. One per argument, never on typing or preview |
| Animation | `transform` and `opacity` only |

---

## 8. Known trade-offs: do not "fix"

| We left out | Why |
|---|---|
| Framework (React, Next.js) | Three screens. Setup costs time and earns nothing |
| Build step, TypeScript | Fewer things to break before 8:30 PM |
| Database and saved runs | A run takes minutes |
| Automated tests | Use the manual checklist in MEOWXIE.md section 14 |
| Streaming the reply | It's one or two sentences |
| Caching AI replies | Replies depend on what each player types |
| Server-side game state | Players can edit their own game in browser tools. It only affects them |
| More than two calls per argument | They'd make the player wait and use quota. One call to the backup model inside the 7.5-second limit is allowed (D21) |
| Fixed events and prices | Keeps the balance tested |
| Strong rate limiting | A basic per-visitor limit is enough tonight. Also set a spending or quota limit with the provider |

---

## 9. Agent working rules

- Build only what the current prompt asks for.
- Commit after each working step with a short message.
- Start from an empty repo. Never paste code from an older project.
- Before adding a file, library or feature not listed here, stop and ask.
- Never commit `.env`, a key or a token.
- Add anything simplified or hard-coded to `SHORTCUTS.md` straight away.
- After 6:30 PM MYT, fix bugs only.
