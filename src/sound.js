let audio,
  master,
  rumble,
  filter,
  muted = false;
try {
  muted = localStorage.snowQuiet === "yes";
} catch {}
function labelSound() {
  $("sound").textContent = muted ? "Sound off" : "Sound on";
  $("sound").setAttribute("aria-pressed", String(!muted));
}
function unlock() {
  if (muted) return;
  try {
    if (!audio) {
      let A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      audio = new A();
      master = audio.createGain();
      master.gain.value = 0.58;
      master.connect(audio.destination);
      let buf = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate),
        data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++)
        data[i] =
          (Math.random() * 2 - 1) *
          (0.7 + 0.19 * sin(i * 0.002) + 0.11 * sin(i * 0.0057));
      let noise = audio.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;
      filter = audio.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 540;
      rumble = audio.createGain();
      rumble.gain.value = 0;
      noise.connect(filter);
      filter.connect(rumble);
      rumble.connect(master);
      noise.start();
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {}
}
function tone(f, time, volume, delay = 0, end = f) {
  if (!master || muted) return;
  let t = audio.currentTime + delay,
    o = audio.createOscillator(),
    v = audio.createGain();
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(end, t + time);
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(volume, t + 0.011);
  v.gain.exponentialRampToValueAtTime(0.0001, t + time);
  o.connect(v);
  v.connect(master);
  o.start(t);
  o.stop(t + time + 0.02);
}
function collectSound(o) {
  if (o.prize) {
    [523, 659, 784, 1047, 1318].forEach((f, i) =>
      tone(f, 0.85, 0.13, i * 0.11),
    );
    return;
  }
  if (o.id === 15) {
    [988, 784, 659, 494].forEach((f, i) => tone(f, 0.27, 0.083, i * 0.063));
    return;
  }
  let f = o.kind === "goal" ? [523, 587, 659, 784, 880, 1047][got % 6] : 392;
  tone(f, 0.37, 0.115);
  tone(f * 2, 0.22, 0.028, 0.01);
}
function rollSound(dt) {
  if (!rumble) return;
  let speed = dt && !finish && !missed ? Math.min(1, dist(vx, vy) / 400) : 0;
  rumble.gain.setTargetAtTime(0.19 * speed, audio.currentTime, 0.045);
  filter.frequency.setTargetAtTime(
    slippery(x, y) ? 1670 : 220 + 560 * speed,
    audio.currentTime,
    0.05,
  );
}
function setupAudio() {
  labelSound();
  for (let event of ["pointerdown", "touchend", "keydown"])
    addEventListener(event, unlock, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearInput();
      rollSound(0);
    }
  });
  $("sound").onclick = () => {
    muted = !muted;
    try {
      localStorage.snowQuiet = muted ? "yes" : "no";
    } catch {}
    unlock();
    if (master) master.gain.value = muted ? 0 : 0.58;
    labelSound();
    tone(784, 0.3, 0.1);
  };
}
