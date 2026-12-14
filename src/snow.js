const sizes = [
  43, 70, 61, 91, 114, 112, 57, 59, 62, 68, 65, 72, 62, 65, 86, 98, 132, 152,
  73, 103, 107, 119, 118, 150,
];
const clamp = (x, a, b) => Math.max(a, Math.min(x, b)),
  dist = Math.hypot,
  keys = new Set(),
  taps = new Set(),
  { sin, cos, PI } = Math;
let L = 0,
  seed,
  x,
  y,
  r,
  vx,
  vy,
  items,
  pets,
  stuck,
  goal,
  got,
  total,
  clock = 0,
  finish = 0,
  target,
  view = false,
  msg = 0,
  won = new Set();
try {
  won = new Set(JSON.parse(localStorage.bigSnow || "[]"));
} catch {}
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
function rotate(v, ax, ay, a) {
  let [X, Y, Z] = v,
    co = Math.cos(a),
    si = Math.sin(a),
    dot = ax * X + ay * Y;
  return [
    X * co + ay * Z * si + ax * dot * (1 - co),
    Y * co - ax * Z * si + ay * dot * (1 - co),
    Z * co + (ax * Y - ay * X) * si,
  ];
}

const track = document.createElement("canvas");
track.width = 384;
track.height = 1900;
const ctx = track.getContext("2d"),
  map = ctx.createImageData(384, 1900),
  snow = new Float32Array(384 * 1900),
  active = new Set();
// The projected size grows linearly down a flat painted ground plane.
// Each scene uses its own rear and foreground scales.
const perspective = [
  [0.83, 1.15],
  [0.71, 1.22],
  [0.64, 1.26],
  [0.66, 1.24],
  [0.75, 1.19],
  [0.78, 1.17],
];
function depth(b) {
  if (L === 5) return 1 - 0.29 * clamp((b - y) / 620, 0, 1) ** 1.4;
  if (L >= 6) return 0.81 + 0.37 * clamp((b - 300) / 640, 0, 1);
  const [far, near] = perspective[L];
  return far + (near - far) * clamp((b - 300) / 660, 0, 1);
}
function drawAtDepth(o, ride) {
  if (o.y > 1250 || o.y < -60) return;
  let k = depth(o.y);
  g.save();
  g.translate(o.x, o.y);
  g.scale(k, k);
  g.translate(-o.x, -o.y);
  if (o.player) {
    if (!ride) ball();
  } else prop(o);
  g.restore();
}
function harvest(dx, dy) {
  let rr = r * depth(y) * 0.88,
    amount = 0;
  for (let j = Math.floor((y - rr) / 4); j <= (y + rr) / 4; j++)
    for (let i = Math.floor((x - rr) / 4); i <= (x + rr) / 4; i++) {
      let row = j + Math.round(scrollYards / 4),
        k = row * 384 + i,
        t = clamp(
          (rr - dist(i * 4 - x, (j * 4 - y) / 0.74)) / (rr * 0.62),
          0,
          1,
        ),
        a = t * t * (3 - 2 * t);
      if (a > snow[k] && !slippery(i * 4, j * 4)) {
        amount += a - snow[k];
        snow[k] = a;
        active.add(k);
      }
    }
  r = Math.min(92, Math.cbrt(r ** 3 + (amount * 37) / depth(y) ** 2));
  roll(dx, dy);
}
function tracks(dt) {
  let rate = snowfall();
  for (let k of active) {
    let a = (snow[k] = Math.max(0, snow[k] - (rate ? dt / rate : 0))),
      i = k * 4;
    if (!a) active.delete(k);
    map.data[i] = 96;
    map.data[i + 1] = 129;
    map.data[i + 2] = 177;
    map.data[i + 3] = a * 94;
  }
  let offset = Math.floor(scrollYards / 4);
  ctx.putImageData(map, 0, 0, 0, offset, 384, 257);
  g.drawImage(track, 0, scrollYards / 4, 384, 256, 0, 0, 1536, 1024);
}
seed = 174;
const grain = Array.from({ length: 460 }, () => {
  let z = rand() * 2 - 1,
    a = rand() * 6.28,
    q = Math.sqrt(1 - z * z);
  return { v: [q * cos(a), q * sin(a), z], l: rand() * 0.053 };
});
const flakes = Array.from({ length: 264 }, () => [
  rand() * 1536,
  rand() * 1024,
  1 + rand() * 3,
]);
