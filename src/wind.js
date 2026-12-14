// Integrate the same breeze for the powder and the ball. Weather randomness
// is independent of the repeatable placement of each chapter's props.
let wind;
function resetWind() {
  wind = { force: 0, desired: 0, seconds: 0, offset: 0 };
}
function weatherStep(dt, random = Math.random) {
  if (!dt) return;
  wind.seconds -= dt;
  if (wind.seconds <= 0) {
    const strength = [0.58, 0.86, 0.64, 0.69, 0.74, 1, 0.7, 0.78, 1][L];
    wind.desired =
      (random() < 0.5 ? -1 : 1) * strength * (0.5 + 0.5 * random());
    wind.seconds = 2.6 + random() * 3.6;
  }
  wind.force += (wind.desired - wind.force) * (1 - Math.exp(-dt * 1.35));
  wind.offset += wind.force * dt * 96;
}
function windPush(dt, sliding, steering, racing) {
  // Snow grips a resting ball. A rolling one drifts, especially on ice.
  const exposure = clamp(dist(vx, vy) / 95, 0, 1);
  if (!exposure) return;
  vx +=
    wind.force *
    dt *
    exposure *
    (racing ? 170 : sliding ? 95 : steering ? 142 : 62) *
    (1.18 - r / 260);
}
function drawSnowfall() {
  const rate = snowfall();
  if (!rate) return;
  const count = Math.floor(flakes.length * Math.min(1, 12 / rate));
  for (let i = 0; i < count; i++) {
    const [a, b, s] = flakes[i];
    const horizontal = a + wind.offset * (0.65 + s * 0.18) + sin(clock + s) * 8;
    oval(
      ((horizontal % 1536) + 1536) % 1536,
      (b + clock * s * (18 + 220 / rate)) % 1024,
      s,
      s,
      "#ffffffb0",
    );
  }
}
