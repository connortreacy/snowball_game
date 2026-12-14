function start(n) {
  cameraReset = true;
  L = n;
  resetWind();
  seed = 109 + L * 149;
  clearInput();
  items = [];
  prints = [];
  pets = [];
  stuck = [];
  finish = got = total = msg = 0;
  strands = [];
  x = 768;
  y = 643;
  r = 32;
  goal = 4 + L;
  snow.fill(0);
  active.clear();
  map.data.fill(0);
  $("notice").hidden = true;
  let [, id, final, , , pool, animals] = levels[L];
  remaining = limits[L];
  timing = false;
  if (L >= 6) {
    advanced();
    fixTerrain();
    hud();
    return;
  }
  let spots = [
    [1190, 474],
    [360, 494],
    [1170, 780],
    [430, 782],
    [765, 385],
    [1140, 485],
  ];
  let [a, b] = spots[L];
  items.push({ id: final, x: a, y: b, prize: true });
  function place(id, kind) {
    for (let i = 0; i < 1500; i++) {
      let a = 171 + rand() * 1190,
        b = 367 + rand() * 548;
      if (
        ((a < 342 || a > 1190) && (b < 465 || b > 811)) ||
        dist(a - x, b - y) < 148
      )
        continue;
      if (
        [...items, ...pets].some(
          (o) =>
            dist(a - o.x, (b - o.y) * 1.18) <
            (sizes[id] + sizes[o.id]) / 2 + 48,
        )
      )
        continue;
      let o = { x: a, y: b, id, kind, hop: 0, phase: rand() * 6.28 };
      if (kind === "pet") pets.push(o);
      else items.push(o);
      return;
    }
    throw Error("No space");
  }
  animals.forEach((i) => place(i, "pet"));
  for (let i = 0; i < goal; i++) place(id, "goal");
  for (let i = 0; i < 9 + L; i++) place(pool[i % pool.length], "extra");
  terrain();
  fixTerrain();
  hud();
}
function say(s) {
  $("notice").textContent = s;
  $("notice").hidden = false;
  msg = 1.6;
}
function update(dt) {
  if (msg > 0 && (msg -= dt) <= 0) $("notice").hidden = true;
  let held = (k) => keys.has(k) || taps.has(k),
    u = +held("right") - held("left"),
    v = +held("down") - held("up");
  taps.clear();
  if (target?.clientX != null) aim(target);
  if (target) {
    u = target.x - x;
    v = target.y - y;
  }
  let analog = !target && !u && !v && tiltOn && neutral;
  if (analog) {
    u = tiltX;
    v = tiltY;
  }
  let m = dist(u, v),
    mass = clamp((r - 32) / 60, 0, 1);
  let sliding = slippery(x, y),
    tangled = strands.some((s) => s.count < s.nodes.length);
  if (timer(dt, m > 0.05)) return;
  if (L === 5 && !launched) {
    if (m < 0.03) return;
    launched = true;
    $("notice").hidden = true;
  }
  let racing = L === 5 && scrollYards < drop;
  if (recoil > 0) {
    recoil -= dt;
  } else if (racing) slope(dt, u, v, m, sliding, tangled);
  else if (m > 0.001) {
    let speed = target
      ? Math.min(425, m * 4)
      : analog
        ? 415 * Math.min(1, m)
        : 405;
    speed *= depth(y) * (tangled ? 0.52 : 1);
    let response = target && m < 100 ? 10 : 5.6 - 1.6 * mass;
    let blend = 1 - Math.exp(-dt * response * (sliding ? 0.26 : 1));
    vx += ((u / m) * speed - vx) * blend;
    vy += ((v / m) * speed - vy) * blend;
  } else {
    let drag = Math.exp(-dt * (sliding ? 0.49 : 3.7 - 1.1 * mass));
    vx *= drag;
    vy *= drag;
    if (dist(vx, vy) < 5) vx = vy = 0;
  }
  if (pets.some((o) => o.riding) && m > 0.001) {
    const boost = Math.exp(0.54 * dt);
    vx *= boost;
    vy *= boost;
  }
  if (tangled) {
    vx *= Math.exp(-dt * 0.72);
    vy *= Math.exp(-dt * 0.72);
  }
  windPush(dt, sliding, m > 0.001, racing);
  let X = x,
    Y = y;
  x = clamp(x + vx * dt, 89 + r * depth(y), 1447 - r * depth(y));
  let top =
    [251, 291, 306, 301, 278, 262, 307, 274, 270][L] +
    Math.max(0, Math.abs(x - 768) - 365) * 0.45;
  y = clamp(
    y + vy * dt,
    top + r * depth(y) * 0.79,
    981 - r * depth(y) * 0.53 - Math.max(0, Math.abs(x - 768) - 427) * 0.65,
  );
  if (x !== X + vx * dt) vx = 0;
  if (y !== Y + vy * dt) vy = 0;
  if (course) bank();
  if (dist(x - X, y - Y) > 0.001) harvest(x - X, y - Y);
  if (racing) scrollHill();
  movePets(dt);
  interactWithPets(dt);
  for (let o of [...rocks, ...items]) {
    let sep = dist(x - o.x, (y - o.y) * 1.12),
      reach = r * depth(y) + sizes[o.id] * depth(o.y) * 0.32;
    if (sep > reach + 46) o.blocked = false;
    if (o.taken || sep > reach) continue;
    if (o.solid || o.id === 31 || 2 * r < sizes[o.id]) {
      hit(o, reach);
      continue;
    }
    if (o.prize && got < goal) {
      if (msg <= 0) say("Find the " + levels[L][3] + " first");
      continue;
    }

    collectSound(o);
    o.taken = true;
    total++;
    r = Math.min(92, r + 1.4);
    if (o.kind === "goal" && got < goal) {
      got++;
      hud();
      if (got === goal)
        say(
          L === 5
            ? "Presents packed! Reach the sleigh"
            : "Now find the sparkling " + levels[L][4] + "!",
        );
    }
    if (o.id === 15) {
      lights(o);
      continue;
    }
    let angle = Math.atan2(o.y - y, o.x - x);
    stuck.push({
      id: o.id,
      bonus: o.kind === "extra",
      v: [cos(angle) * 0.86, sin(angle) * 0.86, 0.51],
    });
    if (o.prize) {
      finish = 1;
      clearInput();
      $("notice").hidden = true;
      break;
    }
  }
  items = items.filter((o) => !o.taken);
  wires(dt);
}
