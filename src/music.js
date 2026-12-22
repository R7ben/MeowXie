// Soundtrack and the spinning disc. To add a song, put the MP3 in
// assets/music and add one line to TRACKS. Next appears once there are two.

const TRACKS = [
  { title: 'Cats Meow', src: 'assets/music/cats-meow.mp3' }
];
const VOLUME = 0.35;
const KEY = 'meowxie-music';

const disc = document.getElementById('disc');
const next = document.getElementById('next-track');
const player = document.getElementById('player');
const audio = new Audio();
audio.preload = 'none';
audio.volume = VOLUME;
let index = 0;

function load(i) {
  index = i % TRACKS.length;
  audio.src = TRACKS[index].src;
  audio.loop = TRACKS.length === 1;
}

function draw() {
  const on = !audio.paused;
  player.classList.toggle('is-playing', on);
  disc.setAttribute('aria-pressed', String(on));
  const label = `${on ? 'Pause' : 'Play'} music: ${TRACKS[index].title}`;
  disc.setAttribute('aria-label', label);
  disc.title = label;
}

function remember(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* storage blocked */ }
}

function play() { audio.play().catch(() => draw()); }

// Browsers only allow sound after a tap, so the Start button calls this.
export function startMusic() {
  let off = false;
  try { off = localStorage.getItem(KEY) === 'off'; } catch { /* storage blocked */ }
  if (!off && audio.paused) play();
}

load(0);
next.hidden = TRACKS.length < 2;
audio.addEventListener('play', draw);
audio.addEventListener('pause', draw);
audio.addEventListener('ended', () => { load(index + 1); play(); });
disc.addEventListener('click', () => {
  if (audio.paused) { remember(true); play(); } else { remember(false); audio.pause(); }
});
next.addEventListener('click', () => { load(index + 1); remember(true); play(); });
draw();
