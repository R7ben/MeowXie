// Asks Meowxie for a verdict through /api/cat.
// Gives up after 8 seconds, or on any error or bad reply, and returns the
// labelled offline cat instead (ARCHITECTURE.md section 6).

import { fallbackVerdict } from './rules.js';

const TIMEOUT_MS = 8000;
const VERDICTS = ['approve', 'bargain', 'refuse'];
const QUALITIES = ['good', 'weak'];

// request: { day, event, choice, price, money_left_after, cheaper_option, trust, reason, history }
// returns: { verdict, reasonQuality, reply, rememberedDay, offline }
export async function askCat(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch('/api/cat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: controller.signal
    });
    if (!res.ok) return fallbackVerdict(request.price);
    const data = await res.json();
    if (!VERDICTS.includes(data.verdict) || !QUALITIES.includes(data.reason_quality) ||
        typeof data.reply !== 'string' || data.reply.trim() === '') {
      return fallbackVerdict(request.price);
    }
    return {
      verdict: data.verdict,
      reasonQuality: data.reason_quality,
      reply: data.reply,
      rememberedDay: typeof data.remembered_day === 'string' ? data.remembered_day : null,
      offline: false
    };
  } catch {
    return fallbackVerdict(request.price);
  } finally {
    clearTimeout(timer);
  }
}
