const somCanvas = document.getElementById('som-canvas');
const inputCanvas = document.getElementById('input-canvas');
const somCtx = somCanvas.getContext('2d');
const inputCtx = inputCanvas.getContext('2d');

let gridSize = 12;
let eta0 = 0.10;
let speed = 5;
let epoch = 0;
let paused = false;
let som = [];
let inputPoints = [];
const N_POINTS = 400;

const PINK   = [0.97, 0.75, 0.82];
const LAVENDER = [0.72, 0.68, 0.88];
const TEAL   = [0.60, 0.88, 0.84];
const PALETTE = [PINK, LAVENDER, TEAL];

function lerp(a, b, t) { return a + (b - a) * t; }
function lerpColor(a, b, t) { return a.map((v, i) => lerp(v, b[i], t)); }

function generateData() {
  inputPoints = [];
  for (let k = 0; k < N_POINTS; k++) {
    const i = Math.floor(Math.random() * 3);
    const j = (i + 1) % 3;
    const t = Math.random();
    const base = lerpColor(PALETTE[i], PALETTE[j], t);
    inputPoints.push(base.map(v => Math.min(1, Math.max(0, v + (Math.random() - 0.5) * 0.1))));
  }
}

function initSOM() {
  som = [];
  for (let i = 0; i < gridSize; i++) {
    som[i] = [];
    for (let j = 0; j < gridSize; j++) {
      const idx = Math.floor(Math.random() * 3);
      som[i][j] = PALETTE[idx].map(v => Math.min(1, Math.max(0, v + (Math.random() - 0.5) * 0.15)));
    }
  }
}

function dist(a, b) {
  return Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0));
}

function findBMU(input) {
  let best = [0,0], bestDist = Infinity;
  for (let i = 0; i < gridSize; i++)
    for (let j = 0; j < gridSize; j++) {
      const d = dist(som[i][j], input);
      if (d < bestDist) { bestDist = d; best = [i, j]; }
    }
  return best;
}

function trainStep() {
  const t = epoch + 1;
  const maxEpoch = 800;
  const lr = eta0 * Math.exp(-t / maxEpoch);
  const radius = Math.max(0.5, (gridSize / 2) * Math.exp(-t / (maxEpoch / Math.log(gridSize / 2 + 1))));
  const input = inputPoints[Math.floor(Math.random() * inputPoints.length)];
  const [bi, bj] = findBMU(input);
  for (let i = 0; i < gridSize; i++)
    for (let j = 0; j < gridSize; j++) {
      const d = Math.sqrt((i - bi) ** 2 + (j - bj) ** 2);
      if (d < radius) {
        const inf = Math.exp(-(d * d) / (2 * radius * radius));
        for (let k = 0; k < 3; k++)
          som[i][j][k] += lr * inf * (input[k] - som[i][j][k]);
      }
    }
  epoch++;
  document.getElementById('s-epoch').textContent = epoch;
  document.getElementById('s-lr').textContent = lr.toFixed(4);
  document.getElementById('s-radius').textContent = radius.toFixed(2);
}

function drawSOM() {
  const w = somCanvas.getBoundingClientRect().width;
  const h = somCanvas.getBoundingClientRect().height;
  somCanvas.width = w * window.devicePixelRatio;
  somCanvas.height = h * window.devicePixelRatio;
  somCtx.scale(window.devicePixelRatio, window.devicePixelRatio);
  const cw = w / gridSize, ch = h / gridSize;
  for (let i = 0; i < gridSize; i++)
    for (let j = 0; j < gridSize; j++) {
      const [r,g,b] = som[i][j];
      somCtx.fillStyle = `rgb(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)})`;
      somCtx.fillRect(j*cw, i*ch, cw+1, ch+1);
    }
}

function drawInput() {
  const w = inputCanvas.getBoundingClientRect().width;
  const h = inputCanvas.getBoundingClientRect().height;
  inputCanvas.width = w * window.devicePixelRatio;
  inputCanvas.height = h * window.devicePixelRatio;
  inputCtx.scale(window.devicePixelRatio, window.devicePixelRatio);
  inputCtx.fillStyle = '#fff0f5';
  inputCtx.fillRect(0, 0, w, h);

  const pad = 28;
  const corners = [[w/2, pad], [pad, h-pad], [w-pad, h-pad]];

  // draw soft triangle background
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x += 2) {
      const [x0,y0] = corners[0], [x1,y1] = corners[1], [x2,y2] = corners[2];
      const denom = (y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);
      const l0 = ((y1-y2)*(x-x2)+(x2-x1)*(y-y2))/denom;
      const l1 = ((y2-y0)*(x-x2)+(x0-x2)*(y-y2))/denom;
      const l2 = 1-l0-l1;
      if (l0>=0 && l1>=0 && l2>=0) {
        const r = l0*PALETTE[0][0]+l1*PALETTE[1][0]+l2*PALETTE[2][0];
        const g = l0*PALETTE[0][1]+l1*PALETTE[1][1]+l2*PALETTE[2][1];
        const b = l0*PALETTE[0][2]+l1*PALETTE[1][2]+l2*PALETTE[2][2];
        inputCtx.fillStyle = `rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},0.22)`;
        inputCtx.fillRect(x, y, 2, 1);
      }
    }
  }

  // plot points
  inputPoints.forEach(([r,g,b]) => {
    const d0 = dist([r,g,b], PALETTE[0]);
    const d1 = dist([r,g,b], PALETTE[1]);
    const d2 = dist([r,g,b], PALETTE[2]);
    const total = 1/(d0+0.001) + 1/(d1+0.001) + 1/(d2+0.001);
    const w0 = (1/(d0+0.001))/total;
    const w1 = (1/(d1+0.001))/total;
    const w2 = (1/(d2+0.001))/total;
    const px = w0*corners[0][0] + w1*corners[1][0] + w2*corners[2][0];
    const py = w0*corners[0][1] + w1*corners[1][1] + w2*corners[2][1];
    inputCtx.beginPath();
    inputCtx.arc(px, py, 3.5, 0, Math.PI*2);
    inputCtx.fillStyle = `rgba(${Math.round(r*255)},${Math.round(g*255)},${Math.round(b*255)},0.85)`;
    inputCtx.fill();
  });

  // corner dots and labels
  const labels = ['Pink','Lavender','Teal'];
  corners.forEach(([x,y],i) => {
    inputCtx.beginPath();
    inputCtx.arc(x, y, 5, 0, Math.PI*2);
    inputCtx.fillStyle = `rgb(${Math.round(PALETTE[i][0]*255)},${Math.round(PALETTE[i][1]*255)},${Math.round(PALETTE[i][2]*255)})`;
    inputCtx.fill();
    inputCtx.font = '500 10px sans-serif';
    inputCtx.fillStyle = 'rgba(160,120,136,0.9)';
    inputCtx.textAlign = i===1?'left':i===2?'right':'center';
    inputCtx.textBaseline = i===0?'bottom':'top';
    inputCtx.fillText(labels[i], x+(i===1?8:i===2?-8:0), y+(i===0?-8:8));
  });
}

function reset() {
  epoch = 0;
  initSOM();
  generateData();
  drawSOM();
  drawInput();
  document.getElementById('s-epoch').textContent = 0;
  document.getElementById('s-lr').textContent = eta0.toFixed(2);
  document.getElementById('s-radius').textContent = (gridSize/2).toFixed(2);
}

function loop() {
  if (!paused) { for (let i=0;i<speed;i++) trainStep(); drawSOM(); }
  requestAnimationFrame(loop);
}

document.getElementById('btn-reset').addEventListener('click', reset);
document.getElementById('btn-pause').addEventListener('click', () => {
  paused = !paused;
  document.getElementById('btn-pause').textContent = paused?'Resume':'Pause';
});
document.getElementById('r-grid').addEventListener('input', e => {
  gridSize = +e.target.value;
  document.getElementById('o-grid').textContent = gridSize;
  reset();
});
document.getElementById('r-eta').addEventListener('input', e => {
  eta0 = +e.target.value/100;
  document.getElementById('o-eta').textContent = eta0.toFixed(2);
});
document.getElementById('r-speed').addEventListener('input', e => {
  speed = +e.target.value;
  document.getElementById('o-speed').textContent = speed;
});

reset();
loop();
