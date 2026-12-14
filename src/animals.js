let prints = [];
const poses = [
  [41, 165, 355, 251, 87],
  [506, 20, 302, 390, 77],
  [904, 78, 423, 322, 104],
  [1384, 66, 329, 334, 84],
  [41, 537, 357, 297, 116],
  [468, 465, 374, 388, 127],
  [859, 521, 469, 249, 160],
  [1378, 523, 361, 303, 122],
];
function stamp(o, t) {
  let a = o.ox + (o.tx - o.ox) * t,
    b = o.oy + (o.ty - o.oy) * t;
  prints.push({
    x: a,
    y: b,
    id: o.id,
    angle: Math.atan2((o.ty - o.oy) / 0.75, o.tx - o.ox),
    alpha: 1,
  });
  if (prints.length > 360) prints.shift();
}
function footprints(dt) {
  let rate = snowfall();
  for (let p of prints) {
    if (rate) p.alpha -= dt / rate;
    if (dist(x - p.x, (y - p.y) / 0.75) < r * depth(y) * 0.69) p.alpha = 0;
    if (p.alpha <= 0) continue;
    g.save();
    g.translate(p.x, p.y);
    g.scale(depth(p.y), depth(p.y) * 0.75);
    g.rotate(p.angle);
    g.globalAlpha = p.alpha;
    for (let offset of [2, 0]) {
      let color = offset ? "#fffef6c9" : "#607faa87";
      g.save();
      g.translate(0, offset);
      if (p.id === 18) {
        g.lineWidth = 2.2;
        g.lineCap = "round";
        g.strokeStyle = color;
        g.beginPath();
        for (let j of [-7, 7]) {
          for (let d of [-1, 0, 1]) {
            g.moveTo(0, j);
            g.lineTo(d ? 6 : 9, j + d * 4.4);
          }
          g.moveTo(0, j);
          g.lineTo(-4, j);
        }
        g.stroke();
      } else if (p.id >= 20) {
        for (let j of [-1, 1]) {
          let u = j * 8,
            v = j * 9;
          if (p.id === 21 || p.id === 23) {
            for (let k of [-1, 1]) oval(u, v + 3 * k, 7, 2.4, color);
          } else {
            oval(u, v, 4, 5, color);
            for (let k of [-1, 0, 1])
              oval(u + 6 - Math.abs(k), v + k * 4, 2, 1.8, color);
          }
        }
      } else {
        for (let j of [-1, 1]) {
          oval(7, 10 * j, 9, 4.5, color);
          oval(-9 + 3 * j, 4 * j, 4.6, 3.3, color);
        }
      }
      g.restore();
    }
    g.restore();
  }
  prints = prints.filter((p) => p.alpha > 0);
}
function startHop(o, tx, ty) {
  o.ox = o.x;
  o.oy = o.y;
  o.tx = clamp(tx, 155, 1380);
  o.ty = course
    ? clamp(ty, lane(o.tx) - 107, lane(o.tx) + 107)
    : clamp(ty, 420, 875);
  o.flip = o.tx < o.x;
  let stride = [68, 111, 94, 105, 118, 136][o.id - 18] * depth(o.y);
  o.steps = clamp(Math.round(dist(o.tx - o.x, o.ty - o.y) / stride), 1, 4);
  o.duration = o.steps * [0.32, 0.42, 0.35, 0.47, 0.38, 0.43][o.id - 18];
  o.hop = 1;
  o.frame = 0;
  stamp(o, 0);
}
function retreat(o) {
  let score = -Infinity,
    tx = o.x,
    ty = o.y;
  for (let j = 0; j < 36; j++) {
    let a = clamp(o.x + rand() * 520 - 260, 170, 1360),
      b = clamp(o.y + rand() * 390 - 195, 455, 824);
    if (course) b = clamp(b, lane(a) - 105, lane(a) + 105);
    let value =
      Math.min(300, dist(a - x, b - y)) +
      Math.min(210, dist(a - o.x, b - o.y)) +
      Math.min(
        125,
        ...[...rocks, ...items, ...pets]
          .filter((i) => i !== o)
          .map((i) => dist(a - i.x, b - i.y)),
      ) +
      rand() * 40;
    if (value > score) {
      score = value;
      tx = a;
      ty = b;
    }
  }
  startHop(o, tx, ty);
}
function snackIndex() {
  return stuck.findIndex((s) => s.bonus && (s.id === 1 || s.id === 7));
}
function planHop(o) {
  if (o.cooldown > 0) return;
  let d = dist(x - o.x, y - o.y);
  let hunter = o.id === 20 || o.id === 22,
    hungry = o.id === 19 && snackIndex() !== -1;
  let hitch = o.id === 18 && dist(vx, vy) > 35;
  if (
    (hunter || hungry || hitch) &&
    d < depth(y) * (hunter ? 440 : 350) &&
    d > r + 14
  ) {
    let dx = x + 0.16 * vx - o.x,
      dy = y + 0.16 * vy - o.y;
    let k = Math.min(1, (hunter ? 130 : 106) / Math.max(1, dist(dx, dy)));
    startHop(o, o.x + dx * k, o.y + dy * k);
  } else if (
    d < r * depth(y) + 85 * depth(o.y) &&
    ((o.id === 19 && !hungry) || (o.id === 18 && !hitch) || d < 1)
  ) {
    retreat(o);
  }
}
function interactWithPets(dt) {
  for (let o of pets) {
    if (o.riding) {
      o.x = x;
      o.y = y;
      o.riding = Math.max(0, o.riding - dt);
      if (!o.riding) {
        o.cooldown = 6;
        retreat(o);
      }
      continue;
    }
    if (o.cooldown > 0) continue;
    let dx = x - o.x,
      dy = y - o.y,
      d = dist(dx, dy);
    if (d > r * depth(y) + sizes[o.id] * depth(o.y) * 0.32) continue;
    let snack = snackIndex();
    o.cooldown = 4.5;
    if (o.id === 18) {
      o.riding = 3.5;
      o.hop = 0;
      tone(1318, 0.14, 0.08, 0, 1760);
      tone(1568, 0.18, 0.07, 0.14, 1976);
    } else {
      if (o.id === 19 && snack >= 0) {
        let [food] = stuck.splice(snack, 1);
        o.munch = food.id;
        o.chew = 0.95;
        tone(490, 0.09, 0.08, 0, 245);
        tone(440, 0.12, 0.08, 0.12, 220);
        if (!msg)
          say(
            food.id === 1
              ? "The rabbit nabbed a carrot!"
              : "The rabbit nabbed an apple!",
          );
      } else if (o.id !== 19) {
        // A soft deflection never costs a goal or any snow.
        let heavy = o.id === 21 || o.id === 23;
        let push = heavy ? 186 : 105,
          normal = Math.max(d, 1);
        vx = vx * (heavy ? 0.24 : 0.57) + push * (d ? dx / normal : 1);
        vy = vy * (heavy ? 0.24 : 0.57) + (push * dy) / normal;
        recoil = Math.max(recoil, heavy ? 0.18 : 0.11);
        tone(heavy ? 190 : 340, 0.18, 0.1, 0, heavy ? 95 : 490);
      }
      retreat(o);
    }
    break;
  }
}
function movePets(dt) {
  for (let o of pets) {
    o.cooldown = Math.max(0, (o.cooldown || 0) - dt);
    o.chew = Math.max(0, (o.chew || 0) - dt);
    if (o.riding) continue;
    if (!o.hop) {
      planHop(o);
      continue;
    }
    let prev = o.hop;
    o.hop = Math.max(0, o.hop - dt / o.duration);
    let f = (1 - o.hop) * o.steps,
      step = Math.floor(f),
      phase = f - step;
    if (step > Math.floor((1 - prev) * o.steps)) stamp(o, step / o.steps);
    let t = (step + clamp((phase - 0.13) / 0.74, 0, 1)) / o.steps;
    o.x = o.ox + (o.tx - o.ox) * t;
    o.y = o.oy + (o.ty - o.oy) * t;
    o.frame = phase;
  }
}

poses.push(
  [30, 99, 353, 278, 104],
  [442, 58, 398, 320, 123],
  [878, 46, 453, 280, 149],
  [1347, 89, 405, 289, 122],
  [26, 525, 375, 300, 128],
  [449, 484, 402, 324, 138],
  [873, 484, 457, 272, 156],
  [1371, 526, 391, 301, 129],
  [14, 97, 395, 282, 150],
  [429, 61, 420, 318, 156],
  [863, 59, 477, 266, 181],
  [1346, 92, 418, 293, 159],
  [74, 488, 319, 349, 147],
  [451, 463, 373, 370, 160],
  [870, 459, 467, 326, 203],
  [1402, 488, 333, 348, 146],
);
function animal(o) {
  let f = o.frame || 0;
  let phase = f < 0.14 ? 0 : f < 0.36 ? 1 : f < 0.66 ? 2 : f < 0.9 ? 3 : 0;
  let [sx, sy, sw, sh, w] = poses[(o.id - 18) * 4 + phase],
    h = (w * sh) / sw;
  let t = clamp((f - 0.13) / 0.74, 0, 1),
    lift = 4 * t * (1 - t) * [48, 42, 23, 19, 31, 38][o.id - 18];
  let scale = 1 - lift / 85;
  oval(o.x + 3, o.y, w * 0.34 * scale, 8 * scale, "#59688932");
  g.save();
  g.translate(o.x, o.y);
  g.scale(!!o.flip !== (o.id === 23 && !o.hop) ? -1 : 1, 1);
  if (o.hop > 0)
    g.drawImage(
      images[[30, 34, 35][Math.floor((o.id - 18) / 2)]],
      sx,
      sy,
      sw,
      sh,
      -w * 0.5,
      4 - h - lift,
      w,
      h,
    );
  else
    sprite(
      o.id,
      0,
      -sizes[o.id] * 0.46 + sin(clock * 3 + o.phase) * 1.5,
      sizes[o.id],
      sin(clock * 2 + o.phase) * 0.035,
    );
  if (o.chew > 0)
    sprite(
      o.munch,
      w * 0.44,
      -h * 0.56 - lift,
      sizes[o.munch] * Math.min(0.76, o.chew * 1.45),
      -0.32 + sin(o.chew * 28) * 0.14,
    );
  g.restore();
}
