const drop = 6480;
let scrollYards = 0,
  launched = false,
  missed = false;
function runX(t) {
  return 768 + 245 * sin((t - 390) / 507) + 77 * sin((t - 390) / 246);
}
function hill() {
  x = 768;
  y = 390;
  r = 38;
  goal = 12;
  items = [];
  pets = [];
  for (let i = 0; i < 19; i++) {
    let b = 690 + i * 312;
    items.push({
      id: 11,
      x: runX(b) + [0, 39, -39, 0, 26][i % 5],
      y: b,
      kind: "goal",
    });
    if (i % 4 === 1) ice.push({ x: runX(b + 140), y: b + 156, w: 247 });
    if (i % 3 === 0)
      items.push({
        id: i === 18 ? 32 : i % 2 ? 15 : 31,
        x: runX(b + 150) + (i % 2 ? -117 : 124),
        y: b + 150,
        kind: "extra",
        solid: i % 2 === 0 && i !== 18,
      });
    else
      items.push({
        id: [10, 8, 14][i % 3],
        x: runX(b + 140) + (i % 2 ? -147 : 142),
        y: b + 140,
        kind: "extra",
      });
  }
  items.push({ id: 17, x: runX(drop + 780), y: drop + 780, prize: true });
}
function slope(dt, u, v, m, sliding, tangled) {
  let steering = target ? clamp(u / 102, -1, 1) : clamp(u, -1, 1);
  let brake = target ? clamp(v / 185, -1, 1) : clamp(v, -1, 1);
  let desired =
    (241 + (87 * scrollYards) / drop + brake * 117) * (tangled ? 0.54 : 1);
  vy += (desired - vy) * (1 - Math.exp(-dt * (sliding ? 0.69 : 1.85)));
  vx +=
    (steering * (tangled ? 239 : 510) - vx) *
    (1 - Math.exp(-dt * (sliding ? 1.65 : 5.8)));
  let centre = runX(scrollYards + y),
    edge = 318 - r;
  if (Math.abs(x - centre) > edge) {
    let dir = Math.sign(x - centre);
    x = centre + dir * edge;
    vx = -dir * Math.max(92, Math.abs(vx) * 0.53);
  }
}
function scrollHill() {
  let step = clamp(y - 390, 0, drop - scrollYards);
  scrollYards += step;
  y -= step;
  for (let o of [...items, ...rocks, ...ice, ...puffs]) o.y -= step;
  if (scrollYards >= drop && got < goal && !missed) {
    missed = true;
    clearInput();
    $("ribbon").textContent = "Sleigh Hill";
    $("prize").src = images[11].src;
    $("result").textContent = "One more run?";
    $("summary").textContent =
      "You caught " +
      got +
      " of the " +
      goal +
      " presents needed for the sleigh. Steer into the bends early.";
    $("next").textContent = "Choose a chapter";
    $("again").textContent = "Try the hill again";
    $("win").showModal();
  }
}
function snowbank(start, end, curve, vertical, side) {
  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  // Soft packed-snow trough and irregular sunlit rim.
  for (let j = 0; j < 2; j++) {
    g.beginPath();
    for (let t = start; t <= end; t += 6) {
      let q =
        curve(t) +
        side *
          (j * 13 +
            2.8 * sin(t * 0.067 + side) +
            1.4 * sin(t * 0.133) +
            4.4 * cos(t * 0.033));
      if (vertical) g.lineTo(q, t - scrollYards);
      else g.lineTo(t, q);
    }
    g.strokeStyle = j ? "#fffefa" : "#728eb8";
    for (let i = 1; i <= 9; i++) {
      g.globalAlpha = j ? 0.085 : 0.031;
      g.lineWidth = 2 + i * (j ? 3 : 5);
      g.stroke();
    }
  }
  g.restore();
}
function drawHill() {
  const pic = images[29];
  g.drawImage(pic, 0, -scrollYards);
  let first = Math.max(0, Math.floor((scrollYards - 1024) / 336));
  for (let i = first; i <= Math.ceil(scrollYards / 336); i++) {
    let b = 1024 + i * 336 - scrollYards;
    g.save();
    g.translate(0, b + (i % 2 ? 0 : 336));
    g.scale(1, i % 2 ? 1 : -1);
    g.drawImage(pic, 193, 688, 1150, 336, 0, 0, 1536, 337);
    g.restore();
  }
  for (let side of [-1, 1]) {
    for (let row = 2; row >= 0; row--)
      for (let j = 0; j < 50; j++) {
        let d = 475 + j * 166 + side * 47 + row * 77,
          b = d - scrollYards;
        if (b < 0 || b > 1400) continue;
        let a = runX(d) + side * (417 + row * 172 + sin(j * 14) * 28),
          h = 225 + 58 * sin(j * 41 + row) + row * 39;
        if (a < -140 || a > 1670) continue;
        let i = (j + row) % 2;
        oval(a, b, h * 0.29, 19, "#64729732");
        g.drawImage(
          images[36],
          i ? 450 : 0,
          i ? 136 : 51,
          i ? 365 : 445,
          i ? 630 : 757,
          a - h * 0.3,
          b - h,
          h * 0.6,
          h,
        );
        if ((j + row) % 3 === 0)
          for (let k = 0; k < 4; k++)
            spark(
              a + sin(k * 5) * h * 0.13,
              b - h * (0.28 + 0.12 * k),
              4 + sin(clock * 3 + k),
            );
      }
    fence(side);
  }
  if (!launched && !view) {
    $("notice").textContent = "Catch 12 presents · Steer uphill to brake";
    $("notice").hidden = false;
  }
}
