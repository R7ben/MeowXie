// Draws Meowxie from the pixel art in assets/cats. Two cats, five poses.

const CATS = ['black', 'ginger'];
const POSES = ['suspicious', 'pleased', 'furious', 'victory', 'collapse'];
const KEY = 'meowxie-cat';

let cat = CATS[0];
try { if (CATS.includes(localStorage.getItem(KEY))) cat = localStorage.getItem(KEY); } catch { /* storage blocked */ }

export function currentCat() { return cat; }

export function setCat(name) {
  if (!CATS.includes(name)) return;
  cat = name;
  try { localStorage.setItem(KEY, name); } catch { /* storage blocked */ }
  preload();
}

function preload() {
  for (const pose of POSES) new Image().src = `assets/cats/${cat}-${pose}.png`;
}

// Returns an <img> of the cat in the given pose. CSS sets the size.
export function drawCat(pose = 'suspicious') {
  const p = POSES.includes(pose) ? pose : 'suspicious';
  const img = new Image();
  img.src = `assets/cats/${cat}-${p}.png`;
  img.className = `cat cat-${p}`;
  img.alt = `Meowxie the cat banker, looking ${p === 'victory' ? 'delighted' : p === 'collapse' ? 'worn out' : p}`;
  return img;
}

preload();
