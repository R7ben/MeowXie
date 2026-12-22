// "Remind me tomorrow": builds a calendar file (.ics) the player saves and opens.
// No notification permission is ever asked for.

export const LIVE_URL = 'https://meowxie.vercel.app';
const TEXT = 'Check with Meowxie before you spend';
const DEFAULT_TIME = '12:00';
const LENGTH_MINUTES = 15;

const pad = (n) => String(n).padStart(2, '0');
const utcStamp = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
// Local "floating" time: the calendar shows it at that clock time wherever the player is.
const localStamp = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

// Calendar lines longer than 75 characters are folded onto lines that start with a space.
function fold(line) {
  const parts = [];
  let rest = line;
  while (rest.length > 75) {
    const cut = parts.length === 0 ? 75 : 74;
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  parts.push(rest);
  return parts.join('\r\n ');
}

// time is "HH:MM" from the time field; anything else uses 12:00.
export function reminderIcs(time, now = new Date()) {
  const [h, m] = (/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : DEFAULT_TIME).split(':').map(Number);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, h, m);
  const end = new Date(start.getTime() + LENGTH_MINUTES * 60000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Meowxie//Reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${now.getTime()}-${Math.random().toString(36).slice(2, 10)}@meowxie.vercel.app`,
    `DTSTAMP:${utcStamp(now)}`,
    `DTSTART:${localStamp(start)}`,
    `DTEND:${localStamp(end)}`,
    `SUMMARY:${TEXT}`,
    `DESCRIPTION:${TEXT}. Play here: ${LIVE_URL}`,
    `URL:${LIVE_URL}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${TEXT}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

export function downloadIcs(text, name = 'meowxie-reminder.ics') {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
