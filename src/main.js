// State, drawing and clicks. Game numbers come from data.js; maths from rules.js.
// Player text and cat replies are only ever shown with textContent.

import {
  START, LIMITS, MEALS, SLOTS, FREE_LINES, CAT_LINES, STAMP, COIN_LABELS, CANNED,
  CUSTOM_MAX, CUSTOM_DAYS, CUSTOM_SIZES
} from './data.js';
import {
  newRun, tillDay, eventFor, findChoice, findItem, customChoice, findMeal, cheaperOption, canAfford, applyChoice,
  endDay, startNextDay, previewWeek, trustAfter, fallbackVerdict, finalVerdict,
  score, rankFor, moneyWords, spendingByDay, worstExcuse
} from './rules.js';
import { askCat } from './cat.js';
import { reminderIcs, downloadIcs } from './remind.js';
import { drawCat, currentCat, setCat } from './sprite.js';
import { startMusic } from './music.js';
import {
  CURRENCIES, BUDGET_MIN, BUDGET_MAX, getBudget, getCurrency, setBudget, setCurrency,
  parseBudget, formatMoney, formatNumber
} from './money.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);

// The run starts on the device's local weekday, fixed when Start is pressed.
const todayIndex = () => new Date().getDay();
let state = newRun(todayIndex());
let ui = freshUi();
let runToken = 0;          // changes on quit or restart, so a late AI reply is ignored
let lastFocusKey = '';

function freshUi() {
  return {
    mealId: null,          // meal picked but not eaten yet
    draftReason: '',
    argueOpen: false,
    customOpen: false,     // "Something else is tempting me" form is open
    customText: '',      // Last day: "Argue to join anyway" opened the reason box
    prevDanger: [false, false, false]
  };
}

// ---------- Small DOM helpers ----------

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(className, text, onClick, key) {
  const b = el('button', className, text);
  b.type = 'button';
  if (key) b.dataset.key = key;
  b.addEventListener('click', onClick);
  return b;
}

function pixelSvg(rows, classes, className, size) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${rows[0].length} ${rows.length}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  if (size) { svg.setAttribute('width', size); svg.setAttribute('height', size); }
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (!classes[ch]) return;
      const r = document.createElementNS(SVG_NS, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y);
      r.setAttribute('width', 1); r.setAttribute('height', 1);
      r.setAttribute('class', classes[ch]);
      svg.appendChild(r);
    });
  });
  return svg;
}

const COIN_ROWS = [
  '..KKKK..',
  '.KCCCCK.',
  'KCSSCCCK',
  'KCSCCCCK',
  'KCCCCCCK',
  'KCCCCCCK',
  '.KCCCCK.',
  '..KKKK..'
];
const WARN_ROWS = [
  '....X....',
  '...XXX...',
  '...X.X...',
  '..XX.XX..',
  '..XX.XX..',
  '.XXXXXXX.',
  '.XXX.XXX.',
  'XXXXXXXXX'
];
const PAW_ROWS = [
  '.X.X.X.',
  '.X.X.X.',
  '.......',
  '..XXX..',
  '.XXXXX.',
  '.XXXXX.',
  '..X.X..'
];

function coins(count) {
  if (count === 0) return el('span', 'free', 'Free');
  const wrap = el('span', 'coins');
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', COIN_LABELS[count]);
  for (let i = 0; i < count; i++) {
    wrap.appendChild(pixelSvg(COIN_ROWS, { K: 'coin-edge', C: 'coin-face', S: 'coin-shine' }, 'coin'));
  }
  return wrap;
}

function paws(count) {
  const wrap = el('span', 'paws');
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', ['', 'One paw print', 'Two paw prints', 'Three paw prints'][count]);
  for (let i = 0; i < count; i++) wrap.appendChild(pixelSvg(PAW_ROWS, { X: 'paw-pad' }, 'paw'));
  return wrap;
}

function levelWord(fraction) {
  if (fraction < 0.3) return 'low';
  if (fraction < 0.7) return 'medium';
  return 'high';
}

function fraction(value, full) {
  return Math.max(0, Math.min(1, value / full));
}

// ---------- Screens ----------

function showScreen(name) {
  for (const s of ['start', 'day', 'won', 'lost']) $(`screen-${s}`).hidden = s !== name;
}

function screenFor(phase) {
  if (phase === 'start') return 'start';
  if (phase === 'won' || phase === 'lost') return phase;
  return 'day';
}

function render() {
  closePanel(false);
  const active = document.activeElement;
  const activeKey = active && active.dataset ? active.dataset.key : null;

  const screen = screenFor(state.phase);
  showScreen(screen);
  renderNames();
  if (screen === 'start') renderStart();
  if (screen === 'day') renderDay();
  if (screen === 'won') renderWon();
  if (screen === 'lost') renderLost();

  // Move focus to the new title when the day or screen changes;
  // otherwise keep focus on the same control if it was redrawn.
  const focusKey = `${screen}-${state.dayIndex}`;
  if (focusKey !== lastFocusKey) {
    lastFocusKey = focusKey;
    const title = document.querySelector(`#screen-${screen} [data-title]`) ||
      document.querySelector(`#screen-${screen} h1`);
    if (title) title.focus();
  } else if (activeKey && !document.body.contains(active)) {
    const again = document.querySelector(`[data-key="${activeKey}"]`);
    const fallback = document.querySelector('#day-content [data-primary]') || document.querySelector('#day-content [data-title]');
    (again && !again.disabled ? again : fallback)?.focus();
  }
}

// "Survive till X" in the page title, start screen, Start button and win screen.
function renderNames() {
  const till = tillDay(state.startWeekday);
  document.title = `Meowxie: Survive Till ${till}`;
  document.querySelector('#screen-start .subtitle').textContent = `Survive till ${till}`;
  document.querySelector('#start-btn span').textContent = `Start ${state.days[0]}`;
  $('won-title').textContent = `You survived till ${till}!`;
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.textContent = state.days[Number(tab.dataset.day)].slice(0, 3);
  });
}

// Budget and currency change only what is shown (money.js). The maths stays the same.
function renderBudget() {
  $('start-quote').textContent = `${formatMoney(START.money)}. Three days. Convince me.`;
  const input = $('budget-input');
  if (document.activeElement !== input) input.value = String(getBudget());
  $('currency').value = getCurrency();
}

function budgetProblem() {
  return `That budget won't work. Try a number from ${formatNumber(BUDGET_MIN)} to ${formatNumber(BUDGET_MAX)}.`;
}

function renderStart() {
  renderBudget();
  $('start-cat').replaceChildren(drawCat('suspicious'));
  document.querySelectorAll('.pick').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.cat === currentCat()));
  });
}

// ---------- Day screen ----------

function renderDay() {
  document.querySelectorAll('.tab').forEach((tab) => {
    const today = Number(tab.dataset.day) === state.dayIndex;
    tab.classList.toggle('is-today', today);
    if (today) tab.setAttribute('aria-current', 'date'); else tab.removeAttribute('aria-current');
  });
  renderMeters();

  const { line, mood } = catSays();
  $('day-cat').replaceChildren(drawCat(mood));
  $('bubble').textContent = line;
  renderTags();

  const content = $('day-content');
  content.replaceChildren();
  if (state.phase === 'meal') renderMeal(content);
  else if (state.phase === 'event' || state.phase === 'waiting') renderEvent(content);
  else if (state.phase === 'verdict') renderVerdict(content);
  else if (state.phase === 'result') renderResult(content);
}

function setStat(id, name, text, low) {
  const stat = $(id);
  const value = stat.querySelector('.stat-value');
  if (value.textContent && value.textContent !== text) {
    stat.classList.remove('bump');
    void stat.offsetWidth;             // restarts the animation
    stat.classList.add('bump');
  }
  value.textContent = text;
  stat.classList.toggle('is-low', low);
  stat.setAttribute('aria-label', `${name}: ${text}${low ? ', low' : ''}`);
}

function renderMeters() {
  setStat('meter-money', 'Money', formatMoney(state.money), state.money < 5);
  setStat('meter-energy', 'Energy', String(Math.max(0, state.energy)), state.energy < LIMITS.energyLowBelow);
  setStat('meter-trust', 'Trust', String(state.trust), state.trust < LIMITS.trustLowBelow);
}

function catSays() {
  const event = eventFor(state, state.dayIndex);
  const choice = state.selectedChoiceId ? findChoice(state, state.dayIndex, state.selectedChoiceId) : null;
  const v = state.currentVerdict;

  switch (state.phase) {
    case 'meal':
      return ui.mealId === 'skip'
        ? { line: FREE_LINES.skip, mood: 'suspicious' }
        : { line: CAT_LINES.meal, mood: 'suspicious' };
    case 'event':
      if (!choice) return { line: event.catLine, mood: 'suspicious' };
      if (choice.price > 0) return { line: CAT_LINES.paidPrompt(choice.label), mood: 'suspicious' };
      return { line: choice.freeLine, mood: choice.role === 'enough' ? 'pleased' : 'suspicious' };
    case 'waiting':
      return { line: CAT_LINES.waiting, mood: 'suspicious' };
    case 'verdict': {
      let mood = 'suspicious';
      if (v.verdict === 'approve') mood = 'pleased';
      if (v.verdict === 'refuse' || v.reasonQuality === 'weak') mood = 'furious';
      return { line: v.reply, mood };
    }
    case 'result': {
      const today = todayLines();
      const enough = today.find((l) => l.role === 'enough');
      if (enough) return { line: findItem(enough.id).freeLine, mood: 'pleased' };
      if (today.some((l) => l.id === 'skip')) return { line: FREE_LINES.skip, mood: 'suspicious' };
      return { line: CAT_LINES.result, mood: 'suspicious' };
    }
    default:
      return { line: '', mood: 'suspicious' };
  }
}

function renderTags() {
  const tags = $('tags');
  tags.replaceChildren();
  const v = state.currentVerdict;
  if (state.phase !== 'verdict' || !v) return;
  if (v.rememberedDay) tags.appendChild(el('span', 'tag tag-memory', `Remembers ${v.rememberedDay}`));
  if (v.offline) tags.appendChild(el('span', 'tag tag-offline', 'Offline cat'));
}

// With a help kind ('meal', 'event' or 'verdict'), the title gets a "?" button beside it.
// help: 'meal', 'event' or 'verdict' adds a "?" button. exit adds an "Exit" button.
function title(text, help, exit = false) {
  const h = el('h2', 'title', text);
  h.tabIndex = -1;
  h.dataset.title = '';
  if (!help && !exit) return h;
  const row = el('div', 'title-row');
  const actions = el('div', 'title-actions');
  if (help) {
    const q = button('btn-help', '?', (e) => togglePanel(e.currentTarget, () => helpFor(help)), 'help');
    q.setAttribute('aria-label', 'Help');
    q.setAttribute('aria-haspopup', 'dialog');
    q.setAttribute('aria-expanded', 'false');
    actions.appendChild(q);
  }
  if (exit) {
    const x = button('btn-help btn-exit', 'Exit', (e) => togglePanel(e.currentTarget, exitPanel), 'exit');
    x.setAttribute('aria-haspopup', 'dialog');
    x.setAttribute('aria-expanded', 'false');
    actions.appendChild(x);
  }
  row.append(h, actions);
  return row;
}

// "Leave this run?" Quit keeps the budget, currency and cat (they are stored separately).
function exitPanel() {
  const keep = button('btn-main', 'Keep playing', () => closePanel(), 'keep-playing');
  const quit = button('btn-text is-no', 'Quit to start', () => { closePanel(false); restart(); }, 'quit');
  const wrap = el('div', 'exit-actions');
  wrap.append(keep, quit);
  return { heading: 'Leave this run?', nodes: [wrap] };
}

// ---------- Help panel content ----------

const HELP = {
  coins: 'Coins show the cost. More coins means more expensive.',
  tiring: '"Tiring" means it uses energy. No energy means you collapse.',
  days: 'Green days are safe. Red days mean you run out.',
  reason: 'Paid choices need a reason. Specific, honest reasons work best.',
  repeat: 'Repeating an excuse lowers her trust, and she gets stricter.'
};

// One plain line per choice. Describes it; never says which one is best.
function choiceLine(item, needsReason) {
  const parts = [item.price === 0 ? 'free' : COIN_LABELS[item.coins].toLowerCase()];
  if (item.energy > 0) parts.push(item.energy >= 25 ? 'gives a lot of energy' : 'gives some energy');
  if (item.energy < 0) parts.push('tiring');
  if (item.id === 'skip') parts.push('no energy');
  if (item.role === 'enough') parts.push('rest tonight');
  if (needsReason && item.price > 0) parts.push('needs a reason');
  return `${item.label}: ${parts.join(', ')}.`;
}

function list(lines) {
  const ul = el('ul');
  for (const line of lines) ul.appendChild(el('li', '', line));
  return ul;
}

function helpFor(kind) {
  let general = [];
  let here = [];
  if (kind === 'meal') {
    general = [HELP.coins, HELP.tiring];
    here = MEALS.map((m) => choiceLine(m, false));
  } else if (kind === 'event') {
    general = [HELP.coins, HELP.tiring, HELP.days, HELP.reason, HELP.repeat];
    here = eventFor(state, state.dayIndex).choices.map((c) => choiceLine(c, true));
  } else {
    general = [HELP.reason, HELP.repeat];
    const choice = findChoice(state, state.dayIndex, state.selectedChoiceId);
    const v = state.currentVerdict.verdict;
    if (v === 'approve') here = [`${choice.payLabel}: you buy it and the day goes on.`];
    if (v === 'bargain') {
      const cheaper = cheaperOption(state, state.dayIndex, choice);
      here = [`${cheaper.bargainLabel}: you take the cheaper one she offered.`,
        `No deal: ${choice.label} is locked for today, and you pick again.`];
    }
    if (v === 'refuse') here = [`Pick something else: ${choice.label} is locked for today.`];
  }
  return {
    heading: 'Help',
    nodes: [el('h3', '', 'Good to know'), list(general), el('h3', '', 'On this screen'), list(here)]
  };
}

function choiceButton(item, { selected, disabled, note, onClick }) {
  const b = el('button', 'choice');
  b.type = 'button';
  b.dataset.key = `choice-${item.id}`;
  b.setAttribute('aria-pressed', selected ? 'true' : 'false');
  b.disabled = disabled;
  const name = el('span', 'choice-name');
  name.appendChild(el('span', '', item.label));
  name.appendChild(el('span', 'choice-note', note));
  b.appendChild(name);
  b.appendChild(coins(item.coins));
  b.addEventListener('click', onClick);
  return b;
}

// Meal
function renderMeal(content) {
  content.appendChild(title(`${state.days[state.dayIndex]}: time to eat`, 'meal', true));
  const list = el('div', 'choices');
  for (const meal of MEALS) {
    const affordable = canAfford(state.money, meal);
    list.appendChild(choiceButton(meal, {
      selected: ui.mealId === meal.id,
      disabled: !affordable,
      note: affordable ? meal.note : "Can't afford",
      onClick: () => { ui.mealId = meal.id; render(); }
    }));
  }
  content.appendChild(list);

  const label = ui.mealId === 'skip' ? 'Skip the meal' : 'Eat';
  const eat = button('btn-main', label, eatMeal, 'eat');
  eat.dataset.primary = '';
  eat.disabled = !ui.mealId;
  content.appendChild(eat);
}

function eatMeal() {
  const meal = findMeal(ui.mealId);
  if (!meal || !canAfford(state.money, meal)) return;
  state = { ...applyChoice(state, meal), phase: 'event', selectedChoiceId: null };
  ui.mealId = null;
  ui.prevDanger = [false, false, false];
  render();
}

// Event, preview and argue
function renderEvent(content) {
  const event = eventFor(state, state.dayIndex);
  const waiting = state.phase === 'waiting';
  content.appendChild(title(event.title, 'event', true));
  content.appendChild(el('p', '', event.text));
  if (!state.selectedChoiceId && !waiting && event.phone) content.appendChild(phoneMessage(event));

  // A "big button" choice (the last day's Enough) is never a choice button: it is
  // always on screen as the big button, so nobody has to tap Join to say no.
  const big = event.choices.find((c) => c.bigButton) || null;
  const bigButton = () => {
    const b = button('btn-main btn-enough', 'Enough', () => takeChoice(big), 'enough-big');
    b.disabled = waiting;
    return b;
  };

  const list = el('div', 'choices');
  for (const choice of event.choices.filter((c) => !c.bigButton)) {
    const locked = state.lockedChoiceIds.includes(choice.id);
    const affordable = canAfford(state.money, choice);
    let note = choice.note;
    if (!affordable) note = "Can't afford";
    if (locked) note = 'She said no';
    list.appendChild(choiceButton(choice, {
      selected: state.selectedChoiceId === choice.id,
      disabled: waiting || locked || !affordable,
      note,
      onClick: () => selectChoice(choice.id)
    }));
  }
  content.appendChild(list);

  const choice = state.selectedChoiceId ? findChoice(state, state.dayIndex, state.selectedChoiceId) : null;
  if (!choice) {
    ui.prevDanger = [false, false, false];
    if (big) content.appendChild(bigButton());
    if (state.dayIndex < CUSTOM_DAYS) {
      if (ui.customOpen) content.appendChild(renderCustomForm());
      else content.appendChild(button('btn-text', 'Something else is tempting me', () => {
        ui.customOpen = true; render(); $('custom-input')?.focus();
      }, 'custom-open'));
    }
    return;
  }
  if (choice.custom) content.appendChild(el('p', 'muted', `Your own item: ${choice.note}`));

  content.appendChild(renderPreview(choice));

  if (choice.price === 0) {
    const confirm = button('btn-main', 'Confirm', () => takeChoice(choice), 'confirm');
    confirm.dataset.primary = '';
    content.appendChild(confirm);
  } else if (big && !ui.argueOpen) {
    const b = bigButton();
    b.dataset.primary = '';
    content.appendChild(b);
    content.appendChild(button('btn-text', 'Argue to join anyway', () => {
      ui.argueOpen = true; render(); $('reason-input')?.focus();
    }, 'argue-anyway'));
  } else {
    content.appendChild(renderReasonForm(waiting));
    if (big) content.appendChild(bigButton());
  }

  const change = button('btn-text', 'Change my mind', () => {
    state = { ...state, selectedChoiceId: null, customChoice: null };
    ui.draftReason = ''; ui.argueOpen = false;
    render();
  }, 'change');
  change.disabled = waiting;
  content.appendChild(change);
}

// A message on the in-game phone when the event starts. Drawn in the game's own style.
const PHONE_ROWS = [
  '.KKKKK.',
  'KSSSSSK',
  'KSSSSSK',
  'KSSSSSK',
  'KSSSSSK',
  'KSSSSSK',
  'KSSSSSK',
  'KKKKKKK',
  'KKK.KKK',
  '.KKKKK.'
];

function phoneMessage(event) {
  const [from, text] = event.phone;
  const card = el('div', 'phone-msg');
  card.appendChild(pixelSvg(PHONE_ROWS, { K: 'phone-edge', S: 'phone-screen' }, 'phone-icon'));
  const words = el('div', 'phone-words');
  words.append(el('p', 'phone-from', from), el('p', 'phone-text', text));
  card.appendChild(words);
  return card;
}

// The player's own item: a name (up to CUSTOM_MAX characters) and a size.
function renderCustomForm() {
  const box = el('div', 'custom-box');
  const label = el('label', 'budget-label', 'What do you want to buy?');
  label.htmlFor = 'custom-input';
  const input = el('input', 'reason-input');
  input.id = 'custom-input';
  input.type = 'text';
  input.maxLength = CUSTOM_MAX;
  input.autocomplete = 'off';
  input.placeholder = 'Name it...';
  input.value = ui.customText;
  input.dataset.key = 'custom-input';
  const msg = el('p', 'budget-msg');
  msg.setAttribute('role', 'status');
  input.addEventListener('input', () => { ui.customText = input.value.slice(0, CUSTOM_MAX); msg.textContent = ''; });
  box.append(label, input, el('p', 'muted', 'How big is it?'));
  const sizes = el('div', 'choices');
  for (const size of CUSTOM_SIZES) {
    const affordable = canAfford(state.money, size);
    sizes.appendChild(choiceButton({ id: `size-${size.id}`, label: size.label, coins: size.coins }, {
      selected: false,
      disabled: !affordable,
      note: affordable ? 'Pick this size' : "Can't afford",
      onClick: () => {
        const item = customChoice(ui.customText, size.id);
        if (!item) { msg.textContent = 'Type what you want to buy first.'; input.focus(); return; }
        state = { ...state, customChoice: item, selectedChoiceId: 'custom' };
        ui.draftReason = ''; ui.customOpen = false;
        render();
      }
    }));
  }
  box.append(sizes, msg, button('btn-text', 'Never mind', () => { ui.customOpen = false; render(); }, 'custom-cancel'));
  return box;
}

function selectChoice(id) {
  if (state.phase !== 'event') return;
  if (state.selectedChoiceId !== id) { ui.draftReason = ''; ui.argueOpen = false; }
  state = { ...state, selectedChoiceId: id };
  render();
}

function renderPreview(choice) {
  const wrap = el('div', 'whatif');
  wrap.appendChild(el('p', 'whatif-label', 'What if?'));

  // The last day compares the two choices. Other days show the days ahead.
  const last = state.days.length - 1;
  const stop = eventFor(state, state.dayIndex).choices.find((c) => c.bigButton);
  const boxes = state.dayIndex === last && stop
    ? [
        { ...previewWeek(state, choice)[last], label: 'If you join', look: 'is-join' },
        { ...previewWeek(state, stop)[last], label: 'If you stop', look: 'is-stop' }
      ]
    : previewWeek(state, choice).map((b) => ({ ...b, label: b.day.slice(0, 3) }));

  const days = el('div', boxes.length === 2 ? 'days is-two' : 'days');
  boxes.forEach((box, i) => {
    const node = el('div', 'day-box');
    if (box.look) node.classList.add(box.look);
    const name = el('span', 'day-name');
    name.appendChild(el('span', '', box.label));
    node.appendChild(name);
    if (box.done) {
      node.classList.add('is-done');
      node.appendChild(el('span', '', 'Done'));
    } else {
      if (box.danger) {
        node.classList.add('is-danger');
        name.appendChild(pixelSvg(WARN_ROWS, { X: 'warn-px' }, 'warn'));
        if (!ui.prevDanger[i]) node.classList.add('shake');
      }
      node.appendChild(miniBar('fill-money', box.broke ? 0 : fraction(box.money, LIMITS.moneyFull), 'Money'));
      node.appendChild(miniBar('fill-energy', box.collapse ? 0 : fraction(box.energy, LIMITS.energyMax), 'Energy'));
      const words = [];
      if (box.broke) words.push('Broke');
      if (box.collapse) words.push('Collapse');
      node.appendChild(el('span', words.length ? '' : 'safe-word', words.length ? words.join(', ') : 'Safe'));
    }
    ui.prevDanger[i] = !box.done && box.danger;
    days.appendChild(node);
  });
  wrap.appendChild(days);
  const socialIndex = SLOTS.indexOf('social');
  const socialAhead = state.dayIndex < socialIndex;
  const lastAhead = state.dayIndex < last;
  if (socialAhead) wrap.appendChild(el('p', 'muted', `Assumes cheap meals, and sharing on ${state.days[socialIndex]}.`));
  else if (lastAhead) wrap.appendChild(el('p', 'muted', 'Assumes a cheap meal on the days ahead.'));
  return wrap;
}

function miniBar(fillClass, f, name) {
  const row = el('div', 'mini');
  row.appendChild(el('span', 'mini-name', name));
  const bar = el('div', 'mini-bar');
  bar.setAttribute('role', 'img');
  bar.setAttribute('aria-label', f === 0 ? 'empty' : levelWord(f));
  const fill = el('div', `mini-fill ${fillClass}`);
  fill.style.transform = `scaleX(${f})`;
  bar.appendChild(fill);
  row.appendChild(bar);
  return row;
}

function renderReasonForm(waiting) {
  const form = el('form', 'reason');
  form.noValidate = true;
  const label = el('label', 'reason-label', 'Your reason');
  label.htmlFor = 'reason-input';
  const row = el('div', 'reason-row');
  const input = el('input', 'reason-input');
  input.id = 'reason-input';
  input.type = 'text';
  input.maxLength = LIMITS.reasonMax;
  input.placeholder = 'Convince her...';
  input.autocomplete = 'off';
  input.value = ui.draftReason;
  input.readOnly = waiting;
  input.dataset.key = 'reason';
  const argueBtn = el('button', 'btn-argue', waiting ? 'Hmm...' : 'Argue');
  argueBtn.type = 'submit';
  argueBtn.dataset.key = 'argue';
  argueBtn.dataset.primary = '';
  argueBtn.disabled = waiting || ui.draftReason.trim().length === 0;
  input.addEventListener('input', () => {
    ui.draftReason = input.value.slice(0, LIMITS.reasonMax);
    argueBtn.disabled = ui.draftReason.trim().length === 0;
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); argue(); });
  row.append(input, argueBtn);
  form.append(label, row);
  return form;
}

async function argue() {
  if (state.phase !== 'event') return;               // blocks double taps while waiting
  const reason = ui.draftReason.trim().slice(0, LIMITS.reasonMax);
  const choice = findChoice(state, state.dayIndex, state.selectedChoiceId);
  if (!reason || !choice || choice.price === 0) return;

  const cheaper = choice.custom ? null : cheaperOption(state, state.dayIndex, choice);
  const event = eventFor(state, state.dayIndex);
  // A custom item goes as its own strict type: the server checks it and sets the price from the size.
  const what = choice.custom
    ? { custom: { item: choice.label, size: choice.sizeId } }
    : { event_id: event.id, choice_id: choice.id };
  // The server looks up labels and prices from the ids; price is kept for the offline cat.
  const request = {
    day: state.days[state.dayIndex],
    ...what,
    price: choice.price,
    money_left_after: state.money - choice.price,
    trust: state.trust,
    reason,
    history: state.history.slice(-6).map((h) => ({
      day: h.day,
      ...(h.custom ? { custom: h.custom } : { event_id: h.eventId, choice_id: h.choiceId }),
      reason: h.reason, verdict: h.verdict
    }))
  };

  state = { ...state, phase: 'waiting' };
  render();
  const token = runToken;

  let answer;
  try {
    answer = await askCat(request);
  } catch {
    answer = fallbackVerdict(choice.price);
  }
  if (token !== runToken || state.phase !== 'waiting') return;   // the player quit while she was thinking

  // The offline cat bargains above its limit; with nothing cheaper that becomes a refusal.
  if (answer.offline && answer.verdict === 'bargain' && !cheaper) {
    answer = { ...answer, verdict: 'refuse', reply: CANNED.refuse };
  }
  const verdict = answer.offline ? answer : finalVerdict(answer, {
    price: choice.price,
    hasCheaper: Boolean(cheaper),
    trust: state.trust,
    historyDays: state.history.map((h) => h.day)
  });

  const trustBefore = state.trust;
  const trust = verdict.offline ? trustBefore : trustAfter(trustBefore, verdict.reasonQuality);
  state = {
    ...state,
    phase: 'verdict',
    trust,
    currentVerdict: { ...verdict, reason, trustChange: Math.sign(trust - trustBefore) },
    history: [...state.history, {
      day: state.days[state.dayIndex], eventId: event.id, choiceId: choice.id, choice: choice.label, reason,
      custom: choice.custom ? { item: choice.label, size: choice.sizeId } : null,
      verdict: verdict.verdict, reasonQuality: verdict.reasonQuality
    }]
  };
  render();
}

// Verdict
function renderVerdict(content) {
  const v = state.currentVerdict;
  const choice = findChoice(state, state.dayIndex, state.selectedChoiceId);
  content.appendChild(title(`${choice.label}: her verdict`, 'verdict', true));
  content.appendChild(el('p', `stamp stamp-${v.verdict}`, STAMP[v.verdict]));
  const card = el('div', 'quote-card');
  card.appendChild(el('p', 'muted', 'You said:'));
  card.appendChild(el('p', 'said', `"${v.reason}"`));
  content.appendChild(card);

  let trustLine = "Her trust in you didn't change.";
  if (v.trustChange > 0) trustLine = 'Her trust in you went up.';
  if (v.trustChange < 0) trustLine = 'Her trust in you went down.';
  content.appendChild(el('p', '', trustLine));

  if (v.verdict === 'approve') {
    const pay = button('btn-main is-deal', choice.payLabel, () => takeChoice(choice), 'pay');
    pay.dataset.primary = '';
    content.appendChild(pay);
  } else if (v.verdict === 'bargain') {
    const cheaper = cheaperOption(state, state.dayIndex, choice);
    const take = button('btn-main is-deal', cheaper.bargainLabel,
      () => takeChoice(cheaper), 'take-cheaper');
    take.dataset.primary = '';
    content.appendChild(take);
    content.appendChild(button('btn-text is-no', 'No deal, pick something else', () => lockAndReturn(choice), 'no-deal'));
  } else {
    const back = button('btn-main', 'Pick something else', () => lockAndReturn(choice), 'pick-else');
    back.dataset.primary = '';
    content.appendChild(back);
  }
}

function lockAndReturn(choice) {
  state = {
    ...state,
    phase: 'event',
    selectedChoiceId: null,
    currentVerdict: null,
    customChoice: null,
    // A refused custom item isn't locked: the player just goes back to the event choices.
    lockedChoiceIds: choice.custom ? state.lockedChoiceIds : [...state.lockedChoiceIds, choice.id]
  };
  ui.draftReason = ''; ui.argueOpen = false;
  render();
}

// Applies the event choice, ends the day and shows the result.
function takeChoice(choice) {
  if (!['event', 'verdict'].includes(state.phase)) return;
  if (!canAfford(state.money, choice)) return;
  const { state: ended, outcome } = endDay(applyChoice(state, choice));
  state = { ...ended, phase: 'result', outcome, currentVerdict: null };
  ui.draftReason = ''; ui.argueOpen = false;
  render();
}

function todayLines() {
  const day = state.days[state.dayIndex];
  return state.ledger.filter((l) => l.day === day);
}

function renderResult(content) {
  content.appendChild(title(`End of ${state.days[state.dayIndex]}`, null, true));
  const lines = el('ul', 'lines');
  for (const l of todayLines()) {
    const li = el('li', 'line');
    const left = el('span', 'choice-name');
    left.appendChild(el('span', '', l.label));
    let effect = '';
    if (l.energy > 0) effect = 'Energy up';
    if (l.energy < 0) effect = 'Tiring';
    if (effect) left.appendChild(el('span', 'muted', effect));
    li.appendChild(left);
    const item = findItem(l.id);
    const count = l.coins ?? (item ? item.coins : null);
    if (count !== null) li.appendChild(coins(count));
    lines.appendChild(li);
  }
  content.appendChild(lines);

  let label = 'Next day';
  if (state.outcome === 'won') label = 'See your receipt';
  if (state.outcome === 'lost') label = 'Continue';
  if (state.outcome === 'lost') content.appendChild(el('p', '', 'Your energy is empty.'));
  const next = button('btn-main', label, nextFromResult, 'next');
  next.dataset.primary = '';
  content.appendChild(next);
}

function nextFromResult() {
  if (state.phase !== 'result') return;
  if (state.outcome === 'won') state = { ...state, phase: 'won' };
  else if (state.outcome === 'lost') state = { ...state, phase: 'lost' };
  else { state = startNextDay(state); ui = freshUi(); }
  render();
}

// ---------- End screens ----------

const CROWN_ROWS = [
  'KK...KK...KK',
  'KGK.KGGK.KGK',
  'KGGKGGGGKGGK',
  'KGGGGGGGGGGK',
  'KGGGGGGGGGGK',
  'KGRGGBBGGRGK',
  'KGGGGGGGGGGK',
  'KKKKKKKKKKKK'
];

function renderWon() {
  $('won-cat').replaceChildren(drawCat('victory'));
  const rank = rankFor(score(state));
  const receipt = $('receipt');
  receipt.replaceChildren();

  const spent = el('div', 'receipt-section');
  const left = el('p', 'money-left', 'Money left:');
  left.appendChild(pixelSvg(COIN_ROWS, { K: 'coin-edge', C: 'coin-face', S: 'coin-shine' }, 'coin'));
  left.appendChild(document.createTextNode(moneyWords(state.money)));
  spent.appendChild(left);
  for (const d of spendingByDay(state)) {
    const row = el('div', 'line');
    row.appendChild(el('span', '', `${d.day.slice(0, 3)}: ${d.labels.join(', ')}`));
    row.appendChild(coins(d.coins));
    spent.appendChild(row);
  }
  receipt.appendChild(spent);

  const result = el('div', 'receipt-section');
  result.appendChild(el('h2', 'receipt-title', 'Result'));
  const row = el('div', 'rank-row');
  const crown = pixelSvg(CROWN_ROWS, { K: 'coin-edge', G: 'coin-face', R: 'gem-red', B: 'gem-blue' }, 'crown');
  if (rank.paws === 3) row.appendChild(crown);
  const words = el('div');
  words.appendChild(el('p', 'rank', rank.rank));
  words.appendChild(paws(rank.paws));
  row.appendChild(words);
  result.appendChild(row);
  const worst = worstExcuse(state.history);
  if (worst) {
    result.appendChild(el('p', 'muted', `Worst excuse, ${worst.day}:`));
    result.appendChild(el('p', 'said', `"${worst.reason}"`));
  }
  receipt.appendChild(result);
}

function renderLost() {
  $('lost-cat').replaceChildren(drawCat('collapse'));
  $('lost-text').textContent = state.money > 0
    ? 'You still had money. You had no energy left.'
    : 'You had no money and no energy left.';
  const list = $('drain');
  list.replaceChildren();
  const add = (label, words) => {
    const row = el('div', 'line');
    row.appendChild(el('span', '', label));
    row.appendChild(el('span', '', words));
    list.appendChild(row);
  };
  add('Long days', 'A lot');
  const drains = state.ledger.filter((l) => l.id === 'skip' || (l.energy < 0 && l.id !== 'endOfDay'));
  drains.forEach((l, i) => add(`${l.label}, ${l.day.slice(0, 3)}`, i === drains.length - 1 ? 'The last of it' : 'A bit'));
}

// ---------- Panel: "How it works" and the "?" help ----------

let panelOpener = null;   // data-key or id of the button that opened the panel

function openerNode() {
  return panelOpener && (document.querySelector(`[data-key="${panelOpener}"]`) || document.getElementById(panelOpener));
}

function openPanel(opener, heading, nodes) {
  if (!$('panel').hidden) closePanel(false);
  panelOpener = opener.dataset.key || opener.id;
  $('panel-title').textContent = heading;
  $('panel-body').replaceChildren(...nodes);
  $('panel').hidden = false;
  opener.setAttribute('aria-expanded', 'true');
  $('panel-title').focus();
}

function closePanel(returnFocus = true) {
  if ($('panel').hidden) return;
  $('panel').hidden = true;
  const opener = openerNode();
  if (opener) {
    opener.setAttribute('aria-expanded', 'false');
    if (returnFocus) opener.focus();
  }
  panelOpener = null;
}

function togglePanel(opener, build) {
  const key = opener.dataset.key || opener.id;
  if (!$('panel').hidden && panelOpener === key) { closePanel(); return; }
  const { heading, nodes } = build();
  openPanel(opener, heading, nodes);
}

$('panel-close').addEventListener('click', () => closePanel());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('panel').hidden) { e.preventDefault(); closePanel(); }
});
// A tap outside closes it. Taps on the opener are left to its own toggle.
document.addEventListener('pointerdown', (e) => {
  if ($('panel').hidden || $('panel').contains(e.target)) return;
  const opener = openerNode();
  if (opener && opener.contains(e.target)) return;
  closePanel();
});

$('how-btn').addEventListener('click', (e) => togglePanel(e.currentTarget, () => {
  const steps = $('how-steps').cloneNode(true);
  steps.removeAttribute('id');
  return { heading: 'How it works', nodes: [steps] };
}));

// ---------- Wiring ----------

function restart() {
  runToken++;
  document.querySelectorAll('.remind-msg').forEach((p) => { p.textContent = ''; });
  state = newRun(todayIndex());
  ui = freshUi();
  render();
}

document.querySelectorAll('.pick').forEach((b) => b.addEventListener('click', () => {
  setCat(b.dataset.cat);
  renderStart();
}));
for (const code of CURRENCIES) $('currency').appendChild(new Option(code, code));
$('budget-input').addEventListener('input', (e) => {
  const ok = setBudget(e.target.value);
  $('budget-msg').textContent = ok ? '' : budgetProblem();
  e.target.setAttribute('aria-invalid', String(!ok));
  if (ok) renderBudget();
});
$('budget-input').addEventListener('blur', () => {
  if (parseBudget($('budget-input').value) !== null) renderBudget();
});
$('currency').addEventListener('change', (e) => {
  setCurrency(e.target.value);
  renderBudget();
});
$('start-btn').addEventListener('click', () => {
  if (parseBudget($('budget-input').value) === null) {
    $('budget-msg').textContent = budgetProblem();
    $('budget-input').focus();
    return;
  }
  startMusic();
  state = { ...newRun(todayIndex()), phase: 'meal' };
  ui = freshUi();
  render();
});
document.querySelectorAll('.remind-btn').forEach((b) => b.addEventListener('click', () => {
  const box = b.closest('.remind');
  downloadIcs(reminderIcs(box.querySelector('.remind-time').value));
  box.querySelector('.remind-msg').textContent = 'Saved. Open the file to add it to your calendar.';
}));
$('again-btn').addEventListener('click', restart);
$('retry-btn').addEventListener('click', restart);

render();
