# DESIGN-SYSTEM.md: the anti-drift file

> ## Standing rule: never invent a value.
> Every colour, size, font, space, shadow and duration must come from this file. **If it isn't here, stop and ask.** Don't pick "something close".

**Second rule: the cat's replies contain no digits** (D22). The top bar and the start screen's budget line may show amounts (D31); elsewhere use bars, coins, words and paw prints.

---

## 1. Tokens

Paste this at the top of `style.css`. Components use the variables, never raw values.

```css
:root {
  /* Base */
  --color-ink: #17132B;           /* text, borders, shadows, top bar */
  --color-paper: #FFFAF0;         /* cards, speech bubble */
  --color-white: #FFFFFF;         /* inputs, empty part of meters */
  --color-ground: #FFE9C9;        /* day screen background */
  --color-muted: #4D4668;         /* secondary text on paper or white */
  --color-tab: #3B3558;           /* day tabs that aren't today */

  /* Actions */
  --color-action: #FFD23F;        /* main button, selected choice */
  --color-action-hover: #FFDF73;
  --color-argue: #B92A1B;         /* Argue button, verdict stamp */
  --color-argue-hover: #9E2114;
  --color-disabled: #D9D5CC;
  --color-disabled-text: #5A556B;
  --color-focus: #1F4FD0;

  /* Meaning */
  --color-danger: #C9281A;        /* red preview day */
  --color-safe: #D8F3DF;          /* safe preview day */
  --color-money: #1F9D63;         /* money meter */
  --color-energy: #FFD23F;
  --color-energy-low: #FF8A1F;
  --color-trust: #2F8FD0;
  --color-trust-low: #E2412F;

  /* Scene */
  --color-sky: #8FD3E8;
  --color-skyline: #5FB0CC;
  --color-window: #FFE27A;
  --color-counter: #E2412F;
  --color-counter-edge: #FFB199;
  --color-night: #2B2740;         /* collapse screen */
  --color-coin: #FF9F1C;
  --color-coin-shine: #FFF3C4;

  /* Type */
  --font-display: 'Press Start 2P', monospace;
  --font-body: 'VT323', monospace;
  --text-logo: 42px;
  --text-hero: 24px;
  --text-title: 15px;
  --text-button: 14px;
  --text-label: 12px;
  --text-body: 22px;
  --text-body-lg: 26px;
  --text-input: 20px;

  /* Space */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-5: 24px; --space-6: 32px;

  /* Shape */
  --radius: 0;
  --border: 4px solid var(--color-ink);
  --border-thin: 3px solid var(--color-ink);

  /* Shadow: solid, never blurred */
  --shadow-sm: 0 4px 0 var(--color-ink);
  --shadow-md: 0 6px 0 var(--color-ink);
  --shadow-pressed: 0 1px 0 var(--color-ink);

  /* Motion */
  --motion-press: 80ms;
  --motion-meter: 400ms;
  --motion-stamp: 240ms;
  --motion-shake: 300ms;
  --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
}
```

### Type rules
| Style | Font | Size | Line height | Use |
|---|---|---|---|---|
| Logo | Display | 42px | 1.1 | Start screen only |
| Hero | Display | 24px | 1.35 | Ending titles, verdict stamp |
| Title | Display | 15px | 1.45 | Event title |
| Button | Display | 14px | 1.2 | Main buttons |
| Label | Display | 12px | 1.2 | "What if?", day tabs, top bar |
| Body large | Body | 26px | 1.15 | Quotes, rank |
| Body | Body | 22px | 1.1 | Everything else |
| Input | Body | 20px | 1.1 | Reason box |

- Weight is always 400. Neither font has a real bold.
- Never set sentences in Press Start 2P.

---

## 2. Layout

| Rule | Value |
|---|---|
| Design width | 390px |
| Smallest supported width | 360px, no sideways scrolling |
| Laptop | Same column, 420px wide, centred, on `--color-sky` |
| Side padding | 16px on the day screen, 24px on start and end screens |
| Gap between blocks | 12px |
| Smallest tap target | 44px high |
| Order on the day screen | Top bar, meters, scene with cat, content |

If content is taller than the screen, let the page scroll. Never shrink the text.

---

## 3. Components

### 3.1 Main button
Start, Eat, Next day, Play again, Try again, Share a gift.

| Property | Value |
|---|---|
| Height | 56px. "Enough" is 88px |
| Padding | 0 16px |
| Font | Button style. "Enough" uses 30px, the one exception |
| Border, radius | `--border`, 0 |

| State | Look |
|---|---|
| Default | `--color-action`, ink text, `--shadow-md` |
| Hover | `--color-action-hover` |
| Active | Moves down 5px, `--shadow-pressed`, over `--motion-press` |
| Focus-visible | 4px solid `--color-focus` outline, 3px offset. On the `--color-night` screen, the outline is `--color-white` |
| Disabled | `--color-disabled`, `--color-disabled-text`, no shadow, `not-allowed` cursor |
| Loading | Not used. Only Argue waits |

### 3.2 Argue button
| Property | Value |
|---|---|
| Height | 52px |
| Padding | 0 12px |
| Font | Label style |

| State | Look |
|---|---|
| Default | `--color-argue`, white text, `--shadow-sm` |
| Hover | `--color-argue-hover` |
| Active | Moves down 3px, `--shadow-pressed` |
| Focus-visible | Same outline as the main button |
| Disabled (empty reason) | Same as the main button |
| Loading | Disabled colours, text becomes "Hmm...", and the input is read-only |

### 3.3 Text button
"No deal, pick something else", "Change my mind", "Argue to join anyway".

| State | Look |
|---|---|
| Default | 44px high, no background or border, ink text, underlined |
| Hover | Background `--color-action` |
| Active | Background `--color-action-hover` |
| Focus-visible | Same outline |
| Disabled | `--color-disabled-text`, no underline |
| Loading | Not used |

### 3.4 Choice button
Meals and event choices. Name on the left, coins on the right, optional note in `--color-muted`.

| Property | Value |
|---|---|
| Smallest height | 50px |
| Padding | 6px 12px |
| Font | Body |

| State | Look |
|---|---|
| Default | `--color-paper`, `--border`, `--shadow-sm` |
| Hover | `--color-white` |
| Active | Moves down 3px, `--shadow-pressed` |
| Selected | `--color-action`, `aria-pressed="true"` |
| Focus-visible | Same outline |
| Disabled, can't afford | Disabled colours, note says "Can't afford" |
| Disabled, refused today | Disabled colours, note says "She said no" |
| Loading | All choices disabled while the cat thinks |

### 3.5 Reason box
| Property | Value |
|---|---|
| Height | 52px |
| Padding | 0 9px |
| Label | "Your reason", always visible |
| Limit | 200 characters |
| Placeholder | "Convince her..." in `--color-muted` |

| State | Look |
|---|---|
| Default | White, `--border` |
| Hover | No change |
| Focus-visible | Same outline |
| Read-only while waiting | `--color-disabled` |
| Too short to send | Argue stays disabled. No error message needed |

### 3.6 Meter
Money, Energy, Trust. Word above, bar below. No figure.

| Property | Value |
|---|---|
| Bar height | 20px including `--border-thin` |
| Empty part | `--color-white` |
| Change | Fill scales over `--motion-meter` with `--ease-out` |

| Meter | Full at | Normal | Low |
|---|---|---|---|
| Money | 35 | `--color-money` | Same colour |
| Energy | 100 | `--color-energy` | Below 30: `--color-energy-low` |
| Trust | 100 | `--color-trust` | Below 40: `--color-trust-low` |

Set `aria-label` in words: "Energy, low". Low is below 30%, medium is 30% to 69%, high is 70% or more.

### 3.7 Preview day box
| State | Look |
|---|---|
| Safe | `--color-safe`, ink text |
| Danger | `--color-danger`, white text, warning icon |
| Turning red | Shakes 4px sideways for `--motion-shake`, once |

- Three equal columns, 8px gap, padding 6px 9px.
- Each box has the day name, a small money bar and a small energy bar, 18px high including the border.
- When money is below zero, show an empty bar and the word "Broke".
- When energy is zero or less, show an empty bar and the word "Collapse".

### 3.8 Coins
| Property | Value |
|---|---|
| Size | 24px high, up to four in a row |
| Colours | Ink outline, `--color-coin`, `--color-coin-shine` |
| Free choices | The word "Free" |
| `aria-label` | "Costs a little", "Costs some", "Costs a lot", "Costs too much" |

### 3.9 Speech bubble
`--color-paper`, `--border`, padding 9px 11px, body text. Beside the cat on the day screen. Long replies wrap and the scene grows taller. While waiting, it says "Hmm...".

### 3.10 Verdict stamp
`--color-argue` text and 6px border, `--color-paper` background, Hero text, padding 14px 20px, rotated -4 degrees. Words: "Approved", "Bargain", "Refused". Appears by scaling from 1.6 to 1 over `--motion-stamp`.

### 3.11 Tags
| Tag | Look | When |
|---|---|---|
| "Remembers Wednesday" | Ink background, white text, padding 6px 10px | `rememberedDay` is set |
| "Offline cat" | `--color-disabled` background, ink text, same padding | Fallback was used |

### 3.12 Day tabs
Wed, Thu, Fri in the top bar. Padding 7px 9px, Label style. Today: `--color-action` with ink text. Others: `--color-tab` with white text. Not clickable, so use plain text and no hover.

### 3.13 Receipt
`--color-paper` card on `--color-sky`. The title is `--color-ink`. Dashed 4px ink lines between sections. Shows money left in words, one line per day with coins, paw prints, rank and worst excuse. If no excuse was weak, leave that line out.

| Money left | Words |
|---|---|
| 0 | "Nothing" |
| 1 to 9 | "A little" |
| 10 or more | "Plenty" |

| Score | Paw prints | Rank |
|---|---|---|
| Under 45 | One | Barely made it |
| 45 to 59 | Two | Survivor |
| 60 or more | Three | Meowxie approves |

### 3.14 Budget field (D31)
Inside the start plate: "My budget for three days" label, a white text box with the pixel frame and a `--hud` currency list beside it. A wrong value shows a short `--red-dark` message under it and a red bottom edge on the box; Start then stays on the start screen and moves focus to the box.

### 3.15 Panel and "?" button (D34)
The panel is a `--paper` card with the pixel frame, fixed near the top and centred, at most 440px wide: title, body, full-width Close (main button). Only the body scrolls, so Close is always in view. The "?" is a 44px square `--hud` button beside the screen title; it turns gold while its panel is open. "How it works" uses the text button.

### 3.16 Phone message (D35)
A `--hud` card with the pixel frame and a small pixel phone icon (ink edge, `--join` screen). Sender in `--muted` small text, message below. It sits in the game panel under the event text and fades in once. It must never look like a system notification.

### 3.17 Reminder (D35)
On both end screens, beside the main button: a `--paper` card with "Reminder time", a time box (default 12:00) and the "Remind me tomorrow" text button. After saving, a short `--muted` line explains how to add it to a calendar.

---

## 4. The cat

- Black and white cat, green banker's visor, red collar. Original character.
- Drawn on an 18 by 19 pixel grid as inline SVG with `shape-rendering="crispEdges"`.
- Sizes: 130px on day screens, 150px on the receipt, 270px on the start screen.

| Part | Colour |
|---|---|
| Fur | `#2B2740` |
| Face and chest | `#FFFAF0` |
| Visor | `#1F9D63` |
| Eyes | `#FFD23F` |
| Pupils and mouth | `#17132B` |
| Nose and ears | `#FF9AA8` |
| Collar | `#E2412F` |

| Mood | When |
|---|---|
| Suspicious | Default, waiting, bargain with a good reason, collapse |
| Pleased | Approved, "Enough", receipt |
| Furious | Refused, or any weak reason |

### Sprite map
K fur, W white, G visor, Y eyes, P pupil, N pink, R collar, dot is empty. `f0` to `f3` are the face rows.
```js
const BODY = [
  '..K............K..',
  '.KKK..........KKK.',
  '.KNKK........KKNK.',
  '.KNKKKKKKKKKKKKNK.',
  '.KKKKKKKKKKKKKKKK.',
  '.GGGGGGGGGGGGGGGG.',
  'GGGGGGGGGGGGGGGGGG',
  '.KKKKKKKKKKKKKKKK.',
  'f0', 'f1',
  '.KKKKKKWNNWKKKKKK.',
  '.KKKKWWWWWWWWKKKK.',
  'f2', 'f3',
  '...KKKKWWWWKKKK...',
  '....KRRRRRRRRK....',
  '..KKKKWWWWWWKKKK..',
  '.KKKKKWWWWWWKKKKK.',
  '.KKKKKWWWWWWKKKKK.'
];
const FACE = {
  suspicious: ['.KKKKKKKKKKKKKKKK.', '.KKYPPKKKKKKYPPKK.', '.KKKKWWWWWWWWKKKK.', '..KKKWWPPPPWWKKK..'],
  pleased:    ['.KKKYKKKKKKKKYKKK.', '.KKYKYKKKKKKYKYKK.', '.KKKKWPWWWWPWKKKK.', '..KKKWWPPPPWWKKK..'],
  furious:    ['.KKYKKKKKKKKKKYKK.', '.KKYYRKKKKKKRYYKK.', '.KKKKWWPPPPWWKKKK.', '..KKKWPWWWWPWKKK..']
};
```

---

## 5. Motion

Only these four animations exist:
1. Meter fill changes
2. Preview day shakes when it turns red
3. Verdict stamp lands
4. Buttons press down

Use `transform` and `opacity` only, plus the colour change on hover. Under `prefers-reduced-motion: reduce`, turn all of them off and show the final state.

---

## 6. Accessibility

- Use real `<button>`, `<label>` and `<input>` elements.
- Colour never carries meaning alone. Danger also has an icon and a word.
- Announce the cat's reply with `aria-live="polite"`.
- Move focus to the new title when the day or screen changes.
- Everything works with a keyboard. Enter in the reason box sends it.

---

## 7. Don't

- No gradients, blurred shadows, rounded corners or transparency effects
- No emoji
- No other icon sets or fonts
- No dark mode
- No known cat characters or brand logos
- No digits in the cat's replies
