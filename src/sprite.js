// Draws Meowxie from the sprite map in DESIGN-SYSTEM.md section 4.

const SVG_NS = 'http://www.w3.org/2000/svg';

const COLORS = {
  K: '#2B2740', // fur
  W: '#FFFAF0', // face and chest
  G: '#1F9D63', // visor
  Y: '#FFD23F', // eyes
  P: '#17132B', // pupils and mouth
  N: '#FF9AA8', // nose and ears
  R: '#E2412F'  // collar
};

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

const WIDTH = 18;
const HEIGHT = BODY.length;

const MOOD_WORDS = { suspicious: 'suspicious', pleased: 'pleased', furious: 'furious' };

// Returns an <svg> element of the cat in the given mood, `size` pixels wide.
export function drawCat(mood = 'suspicious', size = 130) {
  const face = FACE[mood] || FACE.suspicious;
  const rows = BODY.map((row) => (/^f\d$/.test(row) ? face[Number(row[1])] : row));

  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${WIDTH} ${HEIGHT}`);
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(Math.round((size * HEIGHT) / WIDTH)));
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Meowxie the cat banker, looking ${MOOD_WORDS[mood] || 'suspicious'}`);

  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const fill = COLORS[row[x]];
      if (!fill) continue;
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', String(y));
      rect.setAttribute('width', '1');
      rect.setAttribute('height', '1');
      rect.setAttribute('fill', fill);
      svg.appendChild(rect);
    }
  });
  return svg;
}
