// Every price, energy change, point value and canned line lives here.
// Numbers are for the code only. The interface never shows digits.

export const DAYS = ['Wednesday', 'Thursday', 'Friday'];
export const DAY_TABS = ['Wed', 'Thu', 'Fri'];

export const START = { money: 35, energy: 40, trust: 50, points: 0 };

export const LIMITS = {
  energyMax: 100,
  trustMax: 100,
  moneyFull: 35,      // money meter is full at this amount
  dailyDrain: 20,     // energy lost at the end of every day
  reasonMax: 200,
  energyLowBelow: 30, // energy meter turns orange below this
  trustLowBelow: 40   // trust meter turns red below this
};

export const TRUST = {
  good: 10,
  weak: -15,
  strictBelow: 40
};

// Code-side verdict thresholds (MEOWXIE.md section 9)
export const VERDICT_RULES = {
  alwaysApproveAtOrBelow: 5,   // price RM5 or less is always approved
  offlineApproveAtOrBelow: 10  // offline cat approves RM10 or less, bargains above
};

export const MEALS = [
  { id: 'normal', label: 'Normal meal', price: 9, energy: 25, points: 5, coins: 2, note: 'Fills you up' },
  { id: 'cheap', label: 'Cheap meal', price: 5, energy: 15, points: 5, coins: 1, note: 'Keeps you going' },
  { id: 'skip', label: 'Skip the meal', price: 0, energy: 0, points: 0, coins: 0, note: 'Running on nothing' }
];

export const EVENTS = [
  {
    day: 'Wednesday',
    title: 'You overslept',
    text: 'Class starts very soon.',
    catLine: 'Overslept again? Choose carefully.',
    choices: [
      { id: 'grab', label: 'Grab', price: 14, energy: 0, points: 20, coins: 3, cheaperId: 'bus', note: 'Fast and comfy', payLabel: 'Pay for the Grab' },
      { id: 'bus', label: 'Bus', price: 3, energy: -15, points: 20, coins: 1, cheaperId: null, note: 'Tiring', payLabel: 'Pay for the bus', bargainLabel: 'Take the bus' },
      { id: 'miss', label: 'Miss class', price: 0, energy: 0, points: 0, coins: 0, cheaperId: null, note: 'No class today' }
    ]
  },
  {
    day: 'Thursday',
    title: "Friend's birthday",
    text: 'Everyone is chipping in for presents.',
    catLine: 'A birthday. Of course it is.',
    choices: [
      { id: 'fullGift', label: 'Full gift', price: 20, energy: 0, points: 30, coins: 4, cheaperId: 'sharedGift', note: 'All from you', payLabel: 'Buy the full gift' },
      { id: 'sharedGift', label: 'Share a gift', price: 10, energy: 0, points: 20, coins: 2, cheaperId: null, note: 'Split with friends', payLabel: 'Chip in for the gift', bargainLabel: 'Share a gift' },
      { id: 'skipGift', label: 'Skip it', price: 0, energy: 0, points: 0, coins: 0, cheaperId: null, note: 'No gift' }
    ]
  },
  {
    day: 'Friday',
    title: 'Club event tonight',
    text: 'Your club is going out after class.',
    catLine: 'One more night out. Are you sure?',
    choices: [
      { id: 'club', label: 'Join', price: 6, energy: -15, points: 20, coins: 1, cheaperId: null, note: 'Tiring', payLabel: 'Pay to join' },
      { id: 'enough', label: 'Say "Enough"', price: 0, energy: 0, points: 10, coins: 0, cheaperId: null, note: 'Rest tonight', bigButton: true }
    ]
  }
];

// What the cat says when a free choice is picked
export const FREE_LINES = {
  skip: "You're running on nothing.",
  miss: 'Free. Your attendance will remember this.',
  skipGift: 'Your friend will understand. Say happy birthday anyway.',
  enough: 'Good. Knowing when to stop is a skill.'
};

export const CANNED = {
  approve: "Fine. But I'm watching you.",
  bargain: 'Too much. Take the cheaper one.',
  refuse: 'No. Put the wallet down.'
};

export const CAT_LINES = {
  meal: 'Food first. What are you eating today?',
  paidPrompt: (label) => `${label}? Explain yourself.`,
  waiting: 'Hmm...',
  result: 'That was the day. Rest up.'
};

export const STAMP = { approve: 'Approved', bargain: 'Bargain', refuse: 'Refused' };

export const RANKS = [
  { min: 60, paws: 3, rank: 'Meowxie approves' },
  { min: 45, paws: 2, rank: 'Survivor' },
  { min: -Infinity, paws: 1, rank: 'Barely made it' }
];

export const MONEY_WORDS = [
  { min: 10, words: 'Plenty' },
  { min: 1, words: 'A little' },
  { min: -Infinity, words: 'Nothing' }
];

export const COIN_LABELS = ['Free', 'Costs a little', 'Costs some', 'Costs a lot', 'Costs too much'];
export const MAX_COINS = 4;

export const END_OF_DAY_LABEL = 'Long day';
