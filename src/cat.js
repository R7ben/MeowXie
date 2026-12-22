// Asks Meowxie for a verdict.
// No AI is connected yet: this always returns the labelled offline cat
// (ARCHITECTURE.md section 6). The request shape matches MEOWXIE.md section 9
// so /api/cat can be wired in here later without touching the rest.

import { fallbackVerdict } from './rules.js';

// request: { day, event, choice, price, money_left_after, cheaper_option, trust, reason, history }
// returns: { verdict, reasonQuality, reply, rememberedDay, offline }
export async function askCat(request) {
  return fallbackVerdict(request.price);
}
