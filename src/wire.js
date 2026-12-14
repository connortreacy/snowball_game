// Ball-centred coordinates, Z up. Pins rotate rigidly. Loose wire has
// inertia, ground friction, gravity and fixed-length links between bulbs.
const up = 0.72,
  along = Math.sqrt(1 - up * up),
  wireStep = 13,
  links = 39;
const toLocal = ([a, b, c]) => [a, along * b + up * c, along * c - up * b];
const project = ([a, b, c]) => [a, along * b - up * c, up * b + along * c];
let strands = [];
function roll(dx, dy) {
  let a = dx / depth(y),
    b = dy / (along * depth(y)),
    d = dist(a, b);
  if (d < 0.00001) return;
  let spin = (v) => rotate(v, -b / d, a / d, d / r);
  for (let s of [...grain, ...stuck]) s.v = project(spin(toLocal(s.v)));
  for (let line of strands) {
    line.travel += d;
    for (let n of line.nodes) {
      if (n.pin) n.pin = spin(n.pin);
      else
        for (let v of [n.p, n.old]) {
          v[0] -= a;
          v[1] -= b;
        }
    }
  }
}
function lights(o) {
  let angle = Math.atan2((o.y - y) / along, o.x - x),
    nodes = [],
    R = r + 3;
  for (let i = 0; i <= links; i++) {
    let t = i * 0.54,
      rad = 0.65 * R + 22 * (1 - cos(t)),
      side = 22 * sin(t);
    let p = [
      cos(angle) * rad - sin(angle) * side,
      sin(angle) * rad + cos(angle) * side,
      -r + 4 + i * 0.18,
    ];
    nodes.push({ p, old: p.slice(), pin: null });
  }
  let line = { nodes, count: 0, travel: 0 };
  strands.push(line);
  pinNode(line);
  say("Tangled! Keep rolling to wind the lights");
}
function pinNode(line) {
  let n = line.nodes[line.count++],
    m = dist(...n.p) || 1;
  n.pin = n.p.map((v) => v / m);
  line.travel = 0;
}
function setPins(line) {
  let R = r + 3;
  for (let i = 0; i < line.count; i++) {
    let n = line.nodes[i];
    if (i) {
      let a = line.nodes[i - 1].pin,
        b = n.pin,
        dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      // Limit separation along the surface, including as the snowball grows.
      let angle = wireStep / R;
      if (dot < cos(angle) || dot > cos(angle * 0.96)) {
        let t = b.map((v, k) => v - dot * a[k]),
          len = dist(...t) || 1;
        n.pin = a.map((v, k) => v * cos(angle) + (t[k] * sin(angle)) / len);
      }
    }
    n.p = n.pin.map((v) => v * R);
  }
}
function solve(line, dt) {
  let { nodes, count } = line;
  setPins(line);
  if (count === nodes.length) return;
  for (let i = count; i < nodes.length; i++) {
    let { p, old } = nodes[i],
      drag = Math.exp(-(p[2] < -r + 5 ? 14 : 3) * dt);
    for (let j = 0; j < 3; j++) {
      let v = (p[j] - old[j]) * drag;
      old[j] = p[j];
      p[j] += v;
    }
    p[2] -= 940 * dt * dt;
  }
  for (let pass = 0; pass < 20; pass++) {
    for (let i = nodes.length - 1; i >= count; i--) {
      let a = nodes[i - 1].p,
        b = nodes[i].p,
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        dz = b[2] - a[2];
      let d = dist(dx, dy, dz) || 0.001,
        k = (1 - wireStep / d) * (i === count ? 1 : 0.5);
      b[0] -= dx * k;
      b[1] -= dy * k;
      b[2] -= dz * k;
      if (i !== count) {
        a[0] += dx * k;
        a[1] += dy * k;
        a[2] += dz * k;
      }
    }
    for (let i = count; i < nodes.length; i++) {
      let p = nodes[i].p;
      p[2] = Math.max(3 - r, p[2]);
      let d = dist(...p) || 1;
      if (d < r + 3) for (let k = 0; k < 3; k++) p[k] *= (r + 3) / d;
    }
  }
  let next = nodes[count];
  if (
    line.travel > wireStep * 0.82 &&
    (dist(...next.p) < r + 5 || line.travel > wireStep * 1.65)
  ) {
    pinNode(line);
    setPins(line);
  }
}
function wires(dt) {
  for (let line of strands) {
    line.acc = (line.acc || 0) + dt;
    let before = line.count;
    while (line.acc >= 1 / 120) {
      solve(line, 1 / 120);
      line.acc -= 1 / 120;
    }
    // Propagate any remaining tension outward after a new pin.
    for (let i = line.count; i < line.nodes.length; i++) {
      let a = line.nodes[i - 1].p,
        b = line.nodes[i].p,
        d = dist(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      if (d > wireStep * 1.025)
        for (let j = 0; j < 3; j++)
          b[j] = a[j] + ((b[j] - a[j]) * wireStep * 1.025) / d;
    }
    if (before !== line.count && line.count % 3 === 1)
      tone(950 + line.count * 12, 0.16, 0.04);
    if (
      before !== line.count &&
      line.count === line.nodes.length &&
      !strands.some((s) => s.count < s.nodes.length)
    )
      say("All wound up!");
  }
}
function drawLights(front) {
  for (let line of strands) {
    let pts = line.nodes.map((n) => project(n.p));
    g.save();
    g.translate(x, y - r * up);
    g.lineCap = "round";
    g.lineJoin = "round";
    for (let i = 1; i < pts.length; i++) {
      let a = pts[i - 1],
        b = pts[i];
      if (a[2] + b[2] >= 0 !== front) continue;
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.strokeStyle = "#264339";
      g.lineWidth = 2.7;
      g.stroke();
      g.strokeStyle = "#81967c";
      g.lineWidth = 0.85;
      g.stroke();
    }
    for (let i = 0; i < pts.length; i += 3) {
      let [a, b, z] = pts[i];
      if (z >= 0 !== front) continue;
      let color = ["#f44728", "#ffbd20", "#30c798", "#5695ff", "#ff7099"][
        (i / 3) % 5
      ];
      g.save();
      g.translate(a, b);
      g.rotate(Math.atan2(b, a) + PI / 2);
      g.fillStyle = "#36564a";
      g.fillRect(-3, -4, 6, 6);
      g.shadowBlur = 12 + 3 * sin(clock * 3 + i);
      g.shadowColor = color;
      oval(0, -7, 5, 6.5, color);
      g.shadowBlur = 0;
      oval(-1, -8, 2.3, 3.6, "#fff8cc");
      g.restore();
    }
    g.restore();
  }
}
