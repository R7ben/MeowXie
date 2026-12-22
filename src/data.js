// Every price, energy change, point value and canned line lives here.
// The top bar shows money, energy and trust as numbers (D22); the cat's replies never contain digits.

// Index matches Date.getDay(): Sunday is 0.
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const RUN_DAYS = 3;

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
  alwaysApproveAtOrBelow: 5,   // price of 5 units or less is always approved
  offlineApproveAtOrBelow: 10  // offline cat approves 10 units or less, bargains above
};

export const MEALS = [
  { id: 'normal', label: 'Normal meal', price: 9, energy: 25, points: 5, coins: 2, note: 'Fills you up' },
  { id: 'cheap', label: 'Cheap meal', price: 5, energy: 15, points: 5, coins: 1, note: 'Keeps you going' },
  { id: 'skip', label: 'Skip the meal', price: 0, energy: 0, points: 0, coins: 0, note: 'Running on nothing' }
];

// Every run uses the same three slots, in this order, so the balance never changes.
// Numbers come from the original Wednesday, Thursday and Friday events.
export const SLOTS = ['mistake', 'social', 'limit'];

export const SLOT_STATS = {
  mistake: [
    { role: 'full', price: 14, energy: 0, points: 20, coins: 3, cheaperRole: 'cheap' },
    { role: 'cheap', price: 3, energy: -15, points: 20, coins: 1, cheaperRole: null },
    { role: 'free', price: 0, energy: 0, points: 0, coins: 0, cheaperRole: null }
  ],
  social: [
    { role: 'full', price: 20, energy: 0, points: 30, coins: 4, cheaperRole: 'shared' },
    { role: 'shared', price: 10, energy: 0, points: 20, coins: 2, cheaperRole: null },
    { role: 'skip', price: 0, energy: 0, points: 0, coins: 0, cheaperRole: null }
  ],
  limit: [
    { role: 'join', price: 6, energy: -15, points: 20, coins: 1, cheaperRole: null },
    { role: 'enough', price: 0, energy: 0, points: 10, coins: 0, cheaperRole: null, bigButton: true }
  ]
};

// Words only. Paid choices have payLabel; cheaper ones also have bargainLabel; free ones have freeLine.
const ENOUGH = { label: 'Say "Enough"', note: 'Rest tonight', freeLine: 'Good. Knowing when to stop is a skill.' };
const join = (payLabel) => ({ label: 'Join', note: 'Tiring', payLabel });
const missClass = { label: 'Miss class', note: 'No class today', freeLine: 'Free. Your attendance will remember this.' };

const EVENT_WORDS = [
  // Sunday
  { id: 'laundry', day: 'Sunday', slot: 'mistake', title: 'Laundry pile', text: 'Nothing clean is left to wear.', catLine: 'A mountain of laundry. Impressive.', choices: {
    full: { label: 'Laundry service', note: 'Done for you', payLabel: 'Pay for the laundry service' },
    cheap: { label: 'Wash by hand', note: 'Tiring', payLabel: 'Buy the soap', bargainLabel: 'Wash by hand' },
    free: { label: 'Wear it again', note: 'Nobody will notice', freeLine: 'Free. Your nose will remember this.' } } },
  { id: 'familyDinner', day: 'Sunday', slot: 'social', title: 'Family dinner', text: 'Everyone brings a dish tonight.', catLine: 'Family dinner. Bring something sensible.', choices: {
    full: { label: 'Pay for a dish', note: 'All from you', payLabel: 'Buy the dish' },
    shared: { label: 'Split a dish', note: 'Split with a cousin', payLabel: 'Chip in for the dish', bargainLabel: 'Split a dish' },
    skip: { label: 'Skip it', note: 'Come empty-handed', freeLine: 'Free. Bring a smile instead.' } } },
  { id: 'lateHangout', day: 'Sunday', slot: 'limit', title: 'Late hangout', text: 'Friends want to stay out late.', catLine: 'A late night before Monday? Are you sure?', choices: {
    join: join('Pay to join'), enough: ENOUGH } },

  // Monday
  { id: 'heavyRain', day: 'Monday', slot: 'mistake', title: 'Heavy rain', text: 'Class starts soon and it is pouring.', catLine: 'Rain again? Choose carefully.', choices: {
    full: { label: 'Taxi', note: 'Dry and fast', payLabel: 'Pay for the taxi' },
    cheap: { label: 'Bus', note: 'Wet and tiring', payLabel: 'Pay for the bus', bargainLabel: 'Take the bus' },
    free: missClass } },
  { id: 'projectSupplies', day: 'Monday', slot: 'social', title: 'Project supplies', text: 'Your group needs supplies.', catLine: 'Supplies. For the whole group?', choices: {
    full: { label: 'Buy them all', note: 'All from you', payLabel: 'Buy all the supplies' },
    shared: { label: 'Split the cost', note: 'Split with the group', payLabel: 'Chip in for supplies', bargainLabel: 'Split the cost' },
    skip: { label: 'Go without', note: 'Make do', freeLine: 'Free. Hope cardboard is enough.' } } },
  { id: 'gamingNight', day: 'Monday', slot: 'limit', title: 'Gaming night', text: 'Friends booked a gaming cafe.', catLine: 'A gaming night on a Monday?', choices: {
    join: join('Pay to join'), enough: ENOUGH } },

  // Tuesday
  { id: 'reportPrint', day: 'Tuesday', slot: 'mistake', title: 'Report not printed', text: 'It is due this morning.', catLine: 'Not printed? Of course not.', choices: {
    full: { label: 'Express shop', note: 'Fast and pricey', payLabel: 'Pay the express shop' },
    cheap: { label: 'Library queue', note: 'Long and tiring', payLabel: 'Pay for library printing', bargainLabel: 'Use the library' },
    free: { label: 'Hand in late', note: 'Lose some marks', freeLine: 'Free. Your lecturer will remember this.' } } },
  { id: 'studyCafe', day: 'Tuesday', slot: 'social', title: 'Study cafe', text: 'Friends are studying at a cafe.', catLine: 'A cafe. To study. Sure.', choices: {
    full: { label: 'Own set', note: 'All for you', payLabel: 'Buy your own set' },
    shared: { label: 'Share a set', note: 'Split with friends', payLabel: 'Chip in for a set', bargainLabel: 'Share a set' },
    skip: { label: 'Skip it', note: 'Study at home', freeLine: 'Free. Water is also a drink.' } } },
  { id: 'committee', day: 'Tuesday', slot: 'limit', title: 'One more committee', text: 'A committee needs one more helper tonight.', catLine: 'Another committee? Are you sure?', choices: {
    join: join('Pay the committee fee'), enough: ENOUGH } },

  // Wednesday
  { id: 'overslept', day: 'Wednesday', slot: 'mistake', title: 'You overslept', text: 'Class starts very soon.', catLine: 'Overslept again? Choose carefully.', choices: {
    full: { label: 'Taxi', note: 'Fast and comfy', payLabel: 'Pay for the taxi' },
    cheap: { label: 'Bus', note: 'Tiring', payLabel: 'Pay for the bus', bargainLabel: 'Take the bus' },
    free: missClass } },
  { id: 'movieNight', day: 'Wednesday', slot: 'social', title: 'Movie night', text: 'Friends are going to the cinema.', catLine: 'A movie. On a weeknight.', choices: {
    full: { label: 'Premium seat', note: 'Recliner and snacks', payLabel: 'Buy the premium seat' },
    shared: { label: 'Group ticket', note: 'Split with friends', payLabel: 'Chip in for the group ticket', bargainLabel: 'Get the group ticket' },
    skip: { label: 'Skip it', note: 'Watch the trailer', freeLine: 'Free. The trailer was the best part anyway.' } } },
  { id: 'volunteer', day: 'Wednesday', slot: 'limit', title: 'Volunteer shift', text: 'A charity needs helpers tonight.', catLine: 'Kind of you. Can you still stand?', choices: {
    join: join('Pay for the trip'), enough: ENOUGH } },

  // Thursday
  { id: 'charger', day: 'Thursday', slot: 'mistake', title: 'Charger broke', text: 'Your phone is nearly dead.', catLine: 'Broken charger. Again?', choices: {
    full: { label: 'Buy one', note: 'New and fast', payLabel: 'Buy a charger' },
    cheap: { label: 'Borrow one', note: 'Across campus, tiring', payLabel: 'Buy a thank-you drink', bargainLabel: 'Borrow one' },
    free: { label: 'Go without', note: 'Phone stays dead', freeLine: 'Free. Enjoy the silence.' } } },
  { id: 'birthday', day: 'Thursday', slot: 'social', title: "Friend's birthday", text: 'Everyone is chipping in for presents.', catLine: 'A birthday. Of course it is.', choices: {
    full: { label: 'Full gift', note: 'All from you', payLabel: 'Buy the full gift' },
    shared: { label: 'Share a gift', note: 'Split with friends', payLabel: 'Chip in for the gift', bargainLabel: 'Share a gift' },
    skip: { label: 'Skip it', note: 'No gift', freeLine: 'Your friend will understand. Say happy birthday anyway.' } } },
  { id: 'openMic', day: 'Thursday', slot: 'limit', title: 'Open mic night', text: 'Your friends are performing tonight.', catLine: 'Open mic. Late night. Hmm.', choices: {
    join: join('Pay to join'), enough: ENOUGH } },

  // Friday
  { id: 'shuttle', day: 'Friday', slot: 'mistake', title: 'Missed the shuttle', text: 'The campus shuttle just left.', catLine: 'Missed it? Choose carefully.', choices: {
    full: { label: 'Taxi', note: 'Fast and comfy', payLabel: 'Pay for the taxi' },
    cheap: { label: 'Bus', note: 'Tiring', payLabel: 'Pay for the bus', bargainLabel: 'Take the bus' },
    free: missClass } },
  { id: 'dinnerOut', day: 'Friday', slot: 'social', title: 'Dinner out', text: 'Friends want dinner out.', catLine: 'Dinner out. Again?', choices: {
    full: { label: 'Own meal', note: 'A whole plate', payLabel: 'Pay for your meal' },
    shared: { label: 'Share a platter', note: 'Split with friends', payLabel: 'Chip in for the platter', bargainLabel: 'Share a platter' },
    skip: { label: 'Skip it', note: 'Eat at home', freeLine: 'Free. Instant noodles are still food.' } } },
  { id: 'clubEvent', day: 'Friday', slot: 'limit', title: 'Club event tonight', text: 'Your club is going out after class.', catLine: 'One more night out. Are you sure?', choices: {
    join: join('Pay to join'), enough: ENOUGH } },

  // Saturday
  { id: 'meetingTown', day: 'Saturday', slot: 'mistake', title: 'Meeting across town', text: 'Your group meets across town.', catLine: 'Across town? On a Saturday?', choices: {
    full: { label: 'Taxi', note: 'Fast and comfy', payLabel: 'Pay for the taxi' },
    cheap: { label: 'Bus', note: 'Tiring', payLabel: 'Pay for the bus', bargainLabel: 'Take the bus' },
    free: { label: 'Skip it', note: 'Miss the meeting', freeLine: 'Free. Your group chat will remember this.' } } },
  { id: 'futsal', day: 'Saturday', slot: 'social', title: 'Futsal', text: 'Friends booked a court.', catLine: 'Futsal. Who pays for the court?', choices: {
    full: { label: 'Pay for the court', note: 'All from you', payLabel: 'Book the court' },
    shared: { label: 'Split the court', note: 'Split with the team', payLabel: 'Chip in for the court', bargainLabel: 'Split the court' },
    skip: { label: 'Skip it', note: 'Watch from home', freeLine: 'Free. Cheer from your bed.' } } },
  { id: 'nightMarket', day: 'Saturday', slot: 'limit', title: 'Night market', text: 'Friends are heading to the night market.', catLine: 'Night market. Your wallet is nervous.', choices: {
    join: join('Pay to join'), enough: ENOUGH } }
];

// In-game phone message shown when each event starts: [from, text].
const PHONE = {
  laundry: ['Roommate', 'Is that pile of clothes alive?'],
  familyDinner: ['Mum', 'Dinner tonight. Bring a dish!'],
  lateHangout: ['Friends', 'Staying out late tonight. You in?'],
  heavyRain: ['Class group', 'Lecture started. Where are you?'],
  projectSupplies: ['Project group', 'Who is buying the supplies?'],
  gamingNight: ['Squad', 'Gaming cafe tonight. Coming?'],
  reportPrint: ['Class group', 'Printed reports due this morning!'],
  studyCafe: ['Study group', 'We are at the cafe. Join us?'],
  committee: ['Committee', 'We need one more helper tonight!'],
  overslept: ['Class group', 'Where are you? Class is starting.'],
  movieNight: ['Friends', 'Movie tonight! Premium seats?'],
  volunteer: ['Charity club', 'Can you help out tonight?'],
  charger: ['Group chat', 'Hello? You stopped replying.'],
  birthday: ['Birthday group', 'Everyone chip in for the gift!'],
  openMic: ['Best friend', 'I am on stage tonight. Come watch?'],
  shuttle: ['Class group', 'Shuttle left. Are you coming?'],
  dinnerOut: ['Friends', 'Dinner out tonight?'],
  clubEvent: ['Club', 'Going out after class. You in?'],
  meetingTown: ['Project group', 'Meeting across town. On your way?'],
  futsal: ['Futsal team', 'Court booked. Who is paying?'],
  nightMarket: ['Friends', 'Night market tonight!']
};

// Joins the words with the slot numbers. Choice ids are "<eventId>.<role>".
export const EVENTS = EVENT_WORDS.map((e) => ({
  id: e.id, day: e.day, slot: e.slot, title: e.title, text: e.text, catLine: e.catLine,
  phone: PHONE[e.id],
  choices: SLOT_STATS[e.slot].map((s) => ({
    ...e.choices[s.role],
    id: `${e.id}.${s.role}`,
    role: s.role,
    price: s.price, energy: s.energy, points: s.points, coins: s.coins,
    cheaperId: s.cheaperRole ? `${e.id}.${s.cheaperRole}` : null,
    ...(s.bigButton ? { bigButton: true } : {})
  }))
}));

// "Something else is tempting me" (days 1 and 2). The player names it; the size sets the price.
// No cheaper option, no energy, no points.
export const CUSTOM_MAX = 40;
export const CUSTOM_DAYS = 2;   // offered on the first two days of a run
export const CUSTOM_SIZES = [
  { id: 'small', label: 'Small', price: 6, coins: 1 },
  { id: 'medium', label: 'Medium', price: 12, coins: 3 },
  { id: 'big', label: 'Big', price: 20, coins: 4 }
];

// What the cat says about a skipped meal
export const FREE_LINES = {
  skip: "You're running on nothing."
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
