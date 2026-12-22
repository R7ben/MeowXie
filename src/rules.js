// Pure game maths. No page access, no network calls.
// Every function returns new values and never changes its inputs.

import {
  WEEKDAYS, RUN_DAYS, SLOTS, START, LIMITS, TRUST, VERDICT_RULES, MEALS, EVENTS, CANNED, CUSTOM_SIZES,
  RANKS, MONEY_WORDS, MAX_COINS, END_OF_DAY_LABEL
} from './data.js';

// The run's three day names, starting on a weekday index (0 is Sunday), wrapping after Saturday.
export function runDays(startWeekday) {
  return Array.from({ length: RUN_DAYS }, (_, i) => WEEKDAYS[(startWeekday + i) % WEEKDAYS.length]);
}

// "Survive till X": the day after the run's last day.
export function tillDay(startWeekday) {
  return WEEKDAYS[(startWeekday + RUN_DAYS) % WEEKDAYS.length];
}

export function newRun(startWeekday) {
  return {
    phase: 'start',
    startWeekday,
    days: runDays(startWeekday),
    dayIndex: 0,
    money: START.money,
    energy: START.energy,
    trust: START.trust,
    points: START.points,
    selectedChoiceId: null,
    customChoice: null,       // the player's own item, while it is being argued
    lockedChoiceIds: [],
    currentVerdict: null,
    history: [],
    ledger: []
  };
}

// Day N of the run uses slot N, with that weekday's words.
export function eventFor(state, dayIndex) {
  return EVENTS.find((e) => e.day === state.days[dayIndex] && e.slot === SLOTS[dayIndex]);
}

export function findChoice(state, dayIndex, id) {
  if (id === 'custom') return state.customChoice || null;
  return eventFor(state, dayIndex).choices.find((c) => c.id === id) || null;
}

// The player's own item as a choice. Returns null for an empty name or unknown size.
export function customChoice(text, sizeId) {
  const size = CUSTOM_SIZES.find((s) => s.id === sizeId);
  const label = String(text ?? '').trim();
  if (!size || !label) return null;
  return {
    id: 'custom', role: 'custom', custom: true, sizeId: size.id, label, note: size.label,
    price: size.price, energy: 0, points: 0, coins: size.coins, cheaperId: null, payLabel: 'Buy it'
  };
}

// Any meal or event choice, by id.
export function findItem(id) {
  return MEALS.find((m) => m.id === id) || EVENTS.flatMap((e) => e.choices).find((c) => c.id === id) || null;
}

export function findMeal(id) {
  return MEALS.find((m) => m.id === id) || null;
}

export function cheaperOption(state, dayIndex, choice) {
  return choice && choice.cheaperId ? findChoice(state, dayIndex, choice.cheaperId) : null;
}

export function canAfford(money, item) {
  return item.price <= money;
}

function addEnergy(energy, change) {
  return Math.min(LIMITS.energyMax, energy + change);
}

function clampTrust(trust) {
  return Math.max(0, Math.min(LIMITS.trustMax, trust));
}

// Applies a meal or an event choice: money, energy, points and a ledger line.
export function applyChoice(state, item) {
  return {
    ...state,
    money: state.money - item.price,
    energy: addEnergy(state.energy, item.energy),
    points: state.points + item.points,
    ledger: [...state.ledger, {
      day: state.days[state.dayIndex], id: item.id, role: item.role || null, label: item.label,
      money: -item.price, energy: item.energy, coins: item.coins ?? 0
    }]
  };
}

// Takes the daily energy and decides what happens next.
export function endDay(state) {
  const drained = {
    ...state,
    energy: state.energy - LIMITS.dailyDrain,
    ledger: [...state.ledger, {
      day: state.days[state.dayIndex], id: 'endOfDay', label: END_OF_DAY_LABEL,
      money: 0, energy: -LIMITS.dailyDrain
    }]
  };
  let outcome = 'next';
  if (drained.energy <= 0) outcome = 'lost';
  else if (state.dayIndex === state.days.length - 1) outcome = 'won';
  return { state: drained, outcome };
}

export function startNextDay(state) {
  return {
    ...state,
    phase: 'meal',
    dayIndex: state.dayIndex + 1,
    selectedChoiceId: null,
    customChoice: null,
    lockedChoiceIds: [],
    currentVerdict: null
  };
}

// What-if preview (MEOWXIE.md section 8). `state` already includes today's meal.
// Returns one box per day: { day, done, money, energy, broke, collapse, danger }.
export function previewWeek(state, choice) {
  const cheap = findMeal('cheap');
  const socialIndex = SLOTS.indexOf('social');
  const shared = eventFor(state, socialIndex).choices.find((c) => c.role === 'shared');
  const boxes = [];
  let money = state.money;
  let energy = state.energy;

  for (let i = 0; i < state.days.length; i++) {
    if (i < state.dayIndex) {
      boxes.push({ day: state.days[i], done: true });
      continue;
    }
    if (i === state.dayIndex) {
      money -= choice.price;
      energy = addEnergy(energy, choice.energy);
    } else {
      money -= cheap.price;
      energy = addEnergy(energy, cheap.energy);
      if (i === socialIndex) money -= shared.price;   // day 2's shared option
    }
    energy -= LIMITS.dailyDrain;
    const broke = money < 0;
    const collapse = energy <= 0;
    boxes.push({ day: state.days[i], done: false, money, energy, broke, collapse, danger: broke || collapse });
  }
  return boxes;
}

export function trustAfter(trust, reasonQuality) {
  if (reasonQuality === 'good') return clampTrust(trust + TRUST.good);
  if (reasonQuality === 'weak') return clampTrust(trust + TRUST.weak);
  return trust;
}

// Offline cat (ARCHITECTURE.md section 6): approve at 10 units or less, bargain above.
export function fallbackVerdict(price) {
  const verdict = price <= VERDICT_RULES.offlineApproveAtOrBelow ? 'approve' : 'bargain';
  return { verdict, reasonQuality: null, reply: CANNED[verdict], rememberedDay: null, offline: true };
}

// "Code has the final say" (MEOWXIE.md section 9).
// ai: { verdict, reasonQuality, reply, rememberedDay }
// ctx: { price, hasCheaper, trust, historyDays }
export function finalVerdict(ai, ctx) {
  const quality = ai.reasonQuality;
  let verdict = ai.verdict;

  if (ctx.price <= VERDICT_RULES.alwaysApproveAtOrBelow) {
    verdict = 'approve';
  } else if (quality === 'weak') {
    verdict = ctx.hasCheaper ? (verdict === 'approve' ? 'bargain' : verdict) : 'refuse';
  } else if (quality === 'good') {
    if (ctx.trust >= TRUST.strictBelow && verdict === 'refuse') {
      verdict = ctx.hasCheaper ? 'bargain' : 'approve';
    }
  }
  if (verdict === 'bargain' && !ctx.hasCheaper) {
    verdict = quality === 'good' ? 'approve' : 'refuse';
  }

  const rememberedDay = ctx.historyDays.includes(ai.rememberedDay) ? ai.rememberedDay : null;
  // The interface shows no digits (D7): a reply with digits gets the canned line.
  const reply = verdict === ai.verdict && !/\d/.test(ai.reply) ? ai.reply : CANNED[verdict];
  return { verdict, reasonQuality: quality, reply, rememberedDay, offline: false };
}

export function score(state) {
  return Math.max(0, state.money) + state.points;
}

export function rankFor(total) {
  return RANKS.find((r) => total >= r.min);
}

export function moneyWords(money) {
  return MONEY_WORDS.find((w) => money >= w.min).words;
}

// Coins spent per day for the receipt, capped at MAX_COINS.
export function spendingByDay(state) {
  return state.days.map((day) => {
    const lines = state.ledger.filter((l) => l.day === day && l.id !== 'endOfDay');
    const coins = lines.reduce((sum, l) => {
      const item = findItem(l.id);
      return sum + (l.coins ?? (item ? item.coins : 0));
    }, 0);
    return { day, labels: lines.map((l) => l.label), coins: Math.min(MAX_COINS, coins) };
  }).filter((d) => d.labels.length > 0);
}

// Biggest single energy cost; a skipped meal counts as a missed cheap meal.
export function biggestDrain(state) {
  const cheap = findMeal('cheap');
  let worst = null;
  for (const line of state.ledger) {
    if (line.id === 'endOfDay') continue;
    const cost = line.id === 'skip' ? cheap.energy : -line.energy;
    if (cost > 0 && (!worst || cost >= worst.cost)) worst = { label: line.label, day: line.day, cost };
  }
  return worst;
}

export function worstExcuse(history) {
  const weak = history.filter((h) => h.reasonQuality === 'weak');
  if (weak.length === 0) return null;
  return weak.find((h) => h.verdict === 'refuse') || weak[weak.length - 1];
}
