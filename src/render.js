// Preserve physical size on both sides of the ball. The snow itself
// occludes the far hemisphere, rather than miniaturising the pickups.
function drawPickups(b, front) {
  for (const {
    id,
    v: [u, v, z],
  } of stuck) {
    if (z >= 0 !== front || z < -0.92) continue;
    const size = sizes[id];
    const radius = r + 0.08 * size;
    sprite(id, x + u * radius, b + v * radius, size, Math.atan2(v, u) + PI / 2);
  }
}
function ball() {
  drawLights(false);
  let b = y - r * 0.72;
  oval(x + 8, y + 4, r * 1.09, r * 0.52, "#536b9929");
  oval(x + 3, y, r * 0.78, r * 0.36, "#43567f45");
  stuck.sort((a, b) => a.v[2] - b.v[2]);
  drawPickups(b, false);
  let grad = g.createRadialGradient(x - r * 0.39, b - r * 0.51, 1, x, b, r);
  grad.addColorStop(0, "#fffef4");
  grad.addColorStop(0.5, "#f7faff");
  grad.addColorStop(0.86, "#d5e1f2");
  grad.addColorStop(1, "#a7bbda");
  oval(x, b, r, r, grad);
  g.lineWidth = 1.7;
  g.strokeStyle = "#768eaf99";
  g.stroke();
  for (let {
    v: [u, v, z],
    l,
  } of grain)
    if (z > 0) {
      g.strokeStyle = u + v > 0 ? "#5368974d" : "#a1a3bd52";
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(x + u * r, b + v * r);
      g.lineTo(x + (u + l) * r, b + (v - l * 0.67) * r);
      g.stroke();
    }
  drawPickups(b, true);
  drawLights(true);
  for (const o of pets)
    if (o.riding) {
      g.save();
      g.translate(x, b - r - 27 + sin(clock * 9) * 2);
      g.scale(vx < 0 ? -1 : 1, 1);
      sprite(18, 0, 0, sizes[18], clamp(vx / 3000, -0.14, 0.14));
      g.restore();
    }
}
function complete() {
  won.add(L);
  try {
    localStorage.bigSnow = JSON.stringify([...won]);
  } catch {}
  $("ribbon").textContent = "Chapter " + chapterNumber() + " complete";
  $("prize").src = images[levels[L][2]].src;
  $("result").textContent =
    L === 5 ? "A moonlit ride home" : "You found the " + levels[L][4] + "!";
  $("summary").textContent =
    total + " treasures rolled up · " + won.size + " of 9 chapters complete";
  $("again").textContent = "Play again";
  $("next").textContent =
    L === 5
      ? "Choose a chapter"
      : "Next  ·  " + levels[nextChapter()][0] + " →";
  $("win").showModal();
}
let cameraReset = true,
  ox = 0,
  oy = 0,
  scale = 1;
function camera(dt) {
  let W = innerWidth,
    H = innerHeight;
  scale = (view ? Math.min : Math.max)(W / 1536, H / 1024);
  let w = W / scale,
    h = H / scale;
  let left = view
    ? (1536 - w) / 2
    : clamp(((x - 192) / 1152) * (1536 - w), 0, 1536 - w);
  let top = view
    ? (1024 - h) / 2
    : L === 5
      ? clamp(y - h * 0.32, 0, 1024 - h)
      : clamp((y - 620) / 245, 0, 1) * (1024 - h);
  if (!view) {
    top = clamp(
      top,
      Math.max(0, y - h + Math.min(150, h * 0.26)),
      Math.min(1024 - h, Math.max(0, y - h * 0.34)),
    );
    left = clamp(
      left,
      Math.max(0, x - w + Math.min(160, w * 0.33)),
      Math.min(1536 - w, x - Math.min(160, w * 0.33)),
    );
    left = clamp(left, 0, Math.max(0, 1536 - w));
    top = clamp(top, 0, Math.max(0, 1024 - h));
    if (L === 5 && finish) {
      let f = Math.min(1, (finish - 1) / 2);
      left *= 1 - f;
      top *= 1 - f;
    }
  }
  let blend = cameraReset || view ? 1 : 1 - Math.exp(-dt * 8);
  ox += (left - ox) * blend;
  oy += (top - oy) * blend;
  cameraReset = false;
  c.style.width = 1536 * scale + "px";
  c.style.height = 1024 * scale + "px";
  c.style.transform =
    "translate3d(" + -ox * scale + "px," + -oy * scale + "px,0)";
}
onresize = () => {
  cameraReset = true;
};
let last = 0;
function frame(now) {
  let dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if ($("book").open || $("win").open || view) dt = 0;
  clock += dt;
  camera(dt);
  rollSound(dt);
  if (!view && dt && !finish && !missed) update(dt);
  if (L === 5 && !view) drawHill();
  else g.drawImage(images[backgrounds[L]], 0, 0, 1536, 1024);
  if (!view) {
    scenery();
    tracks(dt);
    footprints(dt);
    let ride = L === 5 && finish > 0;
    for (let o of [
      ...items,
      ...rocks,
      ...pets.filter((o) => !o.riding),
      { x, y, player: true },
    ].sort((a, b) => a.y - b.y))
      drawAtDepth(o, ride);
    powder(dt);
    if (finish) {
      finish += dt;
      let p = (finish - 1) / (ride ? 3 : 1.25),
        a = x,
        b = y;
      if (ride) {
        a = x - (x + 300) * p * p;
        b = y - (y - 140) * sin(p * 1.57);
        let k = 1;
        g.save();
        g.translate(a, b);
        g.scale(k, k);
        g.translate(-x, -y);
        ball();
        sprite(17, x, y, 238);
        animal({
          id: 23,
          x: x - 214,
          y: y + 20,
          frame: (clock * 2.7) % 1,
          hop: 1,
          flip: true,
        });
        g.restore();
      }
      for (let i = 0; i < 32; i++) {
        let l = ((i * 17) % 32) / 32,
          f = (p * 2 + l) % 1;
        spark(
          a + cos(i * 2.4) * f * 210,
          b - 55 + sin(i * 2.4) * f * 180,
          13 * (1 - f),
        );
      }
      if (p >= 1 && !$("win").open) complete();
    }
    weatherStep(dt);
    drawSnowfall();
  }
  requestAnimationFrame(frame);
}
