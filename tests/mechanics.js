start(0);
keys.add("right");
for (let i = 0; i < 50; i++) update(1 / 60);
keys.clear();
let prev = x;
for (let i = 0; i < 120; i++) update(1 / 60);
console.log("coast", x - prev, "speed", vx);
if (x - prev < 70 || vx !== 0) throw Error();
let screen = { orientation: { angle: 0 } },
  window = {};
tiltOn = true;
for (let angle of [0, 90, 180, 270]) {
  screen.orientation.angle = angle;
  neutral = null;
  sense({ beta: 0, gamma: 0 });
  for (let j = 0; j < 30; j++)
    sense({
      beta: 15 * sin((angle * PI) / 180),
      gamma: 15 * cos((angle * PI) / 180),
    });
  console.log(angle, tiltX, tiltY);
  if (tiltX < 0.75 || Math.abs(tiltY) > 0.01) throw Error();
}
let innerWidth, innerHeight;
for (let [w, h] of [
  [1024, 768],
  [768, 1024],
  [1366, 768],
  [3440, 1440],
  [390, 844],
]) {
  innerWidth = w;
  innerHeight = h;
  c.style = {};
  for (x of [130, 768, 1380])
    for (y of [380, 643, 928]) {
      cameraReset = true;
      camera(0.016);
      if (
        ox < -0.01 ||
        oy < -0.01 ||
        ox + w / scale > 1536.01 ||
        oy + h / scale > 1024.01 ||
        x < ox ||
        x > ox + w / scale ||
        y < oy ||
        y > oy + h / scale
      )
        throw Error([w, h, x, y, ox, oy]);
    }
}
tiltOn = false;
for (let id of [18, 19, 20, 21, 22, 23])
  for (let side of [1, -1]) {
    start(0);
    let o = { id, hop: 0 };
    pets = [o];
    o.x = side === 1 ? 171 : 1359;
    o.y = 605;
    x = o.x;
    y = o.y;
    movePets(0.016);
    if (o.flip !== side < 0) throw Error("direction");
    let frames = new Set();
    while (o.hop > 0) {
      movePets(0.016);
      frames.add(Math.floor(o.frame * 4));
    }
    console.log(id, o.flip, frames.size, prints.length);
    if (prints.length !== o.steps + 1 || frames.size !== 4) throw Error();
  }
for (let hz of [30, 60, 120]) {
  start(3);
  items = [];
  pets = [];
  r = 74;
  got = goal;
  lights({ x: x + 65, y, prize: true });
  let max = 0,
    avg = 0,
    N = 0;
  for (let j = 0; j < hz * 8 && !finish; j++) {
    target = {
      x: 768 + 420 * cos((j / hz) * 2.3),
      y: 630 + 240 * sin((j / hz) * 2.3),
    };
    update(1 / hz);
    let prev;
    for (let { p } of strands[0].nodes) {
      if (prev) {
        let length = dist(...p.map((v, i) => v - prev[i]));
        max = Math.max(max, length);
        avg += length;
        N++;
      }
      prev = p;
    }
  }
  console.log(hz, strands[0].count, max, avg / N);
  if (strands[0].count !== 40 || !Number.isFinite(max) || max > 13.33)
    throw Error();
}
for (let id of [...Array(18).keys(), 31, 32]) {
  start(0);
  pets = [];
  items = [{ id, x: x + 5, y }];
  r = sizes[id] / 2 - 0.25;
  let old = r;
  update(1 / 60);
  if (total !== 0 || (r >= old && old > 22)) throw Error("oversized " + id);
}
start(0);
pets = [];
items = [{ id: 4, x: x + 57, y }];
let obj = items[0];
r = 46;
for (let i = 0; i < 2; i++) {
  x = obj.x - 57;
  vx = 0;
  vy = 0;
  let before = r;
  update(1 / 60);
  console.log("hit", i + 1, "volume ratio", (r / before) ** 3, "speed", vx);
  if (Math.abs((r / before) ** 3 - 0.9) > 0.0001 || vx >= 0)
    throw Error("impact");
  x = obj.x - 195;
  vx = 0;
  vy = 0;
  update(1 / 60);
}
for (let hz of [30, 60, 120]) {
  start(5);
  keys.add("down");
  for (let j = 0; j < 75 * hz && !finish && !missed && scrollYards < drop; j++)
    update(1 / hz);
  console.log("unsteered descent", hz, scrollYards, got);
  if (scrollYards < drop) throw Error("stuck");
}
