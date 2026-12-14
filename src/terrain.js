// Fixed scenery stays separate from the inventory and the snow map.
// Keep the rock sprites in the depth sort so the ball can pass behind them.
let rocks = [];
function fixTerrain() {
  rocks = items.filter((o) => o.id === 31);
  for (let o of rocks) {
    o.solid = true;
    o.kind = "rock";
  }
  items = items.filter((o) => o.id !== 31);
}
function terrain() {
  scrollYards = 0;
  launched = missed = false;
  ice = [];
  puffs = [];
  recoil = 0;
  course = L === 1 || L === 4;
  if (L === 5) return hill();
  if (course) {
    x = 176;
    y = lane(x);
    items = [];
    pets = [];
    let [, id, final, , , pool, animals] = levels[L];
    let put = (id, x, off, kind) =>
      items.push({ x, y: lane(x) + off, id, kind, prize: kind === "prize" });
    for (let i = 0; i < goal; i++)
      put(
        id,
        304 + (i * 937) / (goal - 1),
        (i % 2 ? 1 : -1) * (L === 4 ? 39 : 34),
        "goal",
      );
    put(final, 1350, 0, "prize");
    put(32, 363, 119, "extra");
    put(31, 1030, -97, "extra");
    put(pool[0], 554, -94, "extra");
    put(8, 780, 90, "extra");
    if (L === 4) put(15, 919, 11, "extra");
    for (let a of L === 4 ? [614, 1120] : [749])
      ice.push({ x: a, y: lane(a) + 12, w: 187 });
    animals.forEach((id, i) => {
      let a = [206, 652, 1160][i];
      pets.push({
        id,
        x: a,
        y: lane(a) + (i % 2 ? 115 : -98),
        kind: "pet",
        phase: i,
        hop: 0,
      });
    });
    return;
  }
  // Use the open gaps, keeping an approach to every goal.
  for (let id of [[31], [], [32, 31, 33], [15, 32, 33], [], [31, 32, 33, 33]][
    L
  ]) {
    let best = -Infinity,
      spot;
    for (let a = 235; a <= 1310; a += 38)
      for (let b = 425; b < 885; b += 34) {
        let gap = Math.min(
          dist(x - a, y - b) - 98,
          ...[...items, ...pets, ...ice].map(
            (o) =>
              dist(o.x - a, (o.y - b) * 1.23) - (o.w || sizes[o.id]) * 0.48,
          ),
        );
        if (gap > best) {
          best = gap;
          spot = { id, x: a, y: b };
        }
      }
    if (id === 33) ice.push({ ...spot, w: clamp(best * 2, 145, 238) });
    else items.push({ ...spot, kind: "extra" });
  }
}
function bank() {
  let slope = (lane(x + 1) - lane(x - 1)) / 2;
  let reach = widthAt(x) - r * depth(y) * 0.76;
  let offset = y - lane(x);
  if (Math.abs(offset) <= reach) return;
  let sign = Math.sign(offset),
    len = dist(slope, 1),
    nx = (slope * sign) / len,
    ny = -sign / len;
  let inward = vx * nx + vy * ny;
  if (inward < 0) {
    vx -= 1.34 * inward * nx;
    vy -= 1.34 * inward * ny;
  }
  y = lane(x) + sign * reach;
}
function hit(o, reach) {
  let dx = x - o.x,
    dy = y - o.y,
    len = dist(dx, dy),
    nx = len ? dx / len : -1,
    ny = len ? dy / len : 0;
  let speed = vx * nx + vy * ny;
  let gap = Math.max(0, reach / dist(nx, ny * 1.12) - len + 0.5);
  x += nx * gap;
  y += ny * gap;
  if (speed < 0) {
    vx -= nx * speed;
    vy -= ny * speed;
  }
  if (o.solid && L === 5 && scrollYards < drop) {
    // Glance off buried rocks so gravity cannot trap the player.
    let side = nx === 0 ? 1 : Math.sign(nx);
    vx = side * Math.max(255, Math.abs(vx));
  }
  if (o.blocked) return;
  tone(195, 0.25, 0.19, 0, 58);
  tone(98, 0.19, 0.13, 0.018, 45);
  o.blocked = true;
  recoil = 0.14;
  let kick = clamp(-speed * 0.77, 186, 355);
  vx += nx * kick;
  vy += ny * kick;
  r *= Math.cbrt(0.9);
  for (let i = 0; i < 23; i++) {
    let a = i * 2.4,
      force = 50 + Math.random() * 165;
    puffs.push({
      x: x - nx * r * 0.7,
      y: y - ny * r * 0.5 - r * 0.4,
      vx: cos(a) * force,
      vy: sin(a) * force - 80,
      t: 0.48,
      size: 2 + Math.random() * 5,
    });
  }
  say(o.solid ? "Watch the rocks!" : "Too big! Roll through fresh snow");
}
function powder(dt) {
  for (let p of puffs) {
    p.t -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 535 * dt;
    if (p.t > 0) {
      g.globalAlpha = Math.min(1, p.t * 5);
      oval(p.x, p.y + 1, p.size, p.size, "#99afcd");
      oval(p.x, p.y, p.size * 0.95, p.size * 0.91, "#ffffff");
    }
  }
  g.globalAlpha = 1;
  puffs = puffs.filter((p) => p.t > 0);
}
function scenery() {
  if (course) {
    g.save();
    for (let side of [-1, 1]) {
      snowbank(-18, 1566, (a) => lane(a) + side * widthAt(a), false, side);
    }
    function tree(i, a, b, h) {
      let [sx, sy, sw, sh] = [
          [0, 51, 445, 757],
          [450, 136, 365, 630],
          [822, 286, 472, 468],
          [1298, 314, 476, 449],
        ][i],
        w = (h * sw) / sh;
      oval(a + 5, b - 8, w * 0.48, h * 0.083, "#52699329");
      g.drawImage(images[36], sx, sy, sw, sh, a - w / 2, b - h, w, h);
    }
    for (let row = 0; row < 2; row++)
      for (let a = 27 + row * 62; a < 1600; a += 128) {
        let high = lane(a) - widthAt(a) - 32 - (1 - row) * 136,
          low = lane(a) + widthAt(a);
        if (high > 276)
          tree(
            (L === 4 ? 0 : 2) + ((Math.floor(a / 128) + row) % 2),
            a,
            high,
            (L === 4 ? 205 : 99) + 24 * sin(a),
          );
        if (low + row * 110 < 1050)
          tree(
            (L === 4 && row ? 0 : 2) + ((Math.floor(a / 128) + row) % 2),
            a,
            low + (row ? 350 : 142),
            (L === 4 && row ? 209 : 103) + 17 * cos(a),
          );
      }
    g.restore();
  }
  for (let p of ice) if (p.y < 1300 && p.y > -250) sprite(33, p.x, p.y, p.w);
}
