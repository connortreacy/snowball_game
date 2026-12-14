function post(a, b, h, type) {
  let w = h * 0.26;
  oval(a + 6, b, w * 0.86, 7, "#536d9437");
  g.drawImage(
    images[37],
    type * 418,
    0,
    418,
    1254,
    a - w * 0.66,
    b - h,
    h / 3,
    h * 1.04,
  );
  if (type === 2) {
    g.save();
    g.shadowBlur = 17;
    g.shadowColor = "#f89b19";
    oval(a + h * 0.033, b - h * 0.7, h * 0.03, h * 0.044, "#ffdb78c2");
    g.restore();
  }
}
function fence(side) {
  const start = Math.max(0, Math.floor((scrollYards - 470) / 146));
  let last;
  g.save();
  g.lineCap = "round";
  for (let j = start; j < 56; j++) {
    let d = 286 + j * 146,
      b = d - scrollYards;
    if (b > 1290) break;
    let a = runX(d) + side * 332,
      h = 92 * depth(b),
      style = j % 4 === 0 ? 2 : j % 2;
    if (last) {
      for (let z of [0.28, 0.64]) {
        for (let [off, size, col] of [
          [4, 15, "#74513f"],
          [2, 12, "#af8057"],
          [1, 7, "#c39868"],
          [-3, 9, "#c1cada"],
          [-5, 6, "#fff9ef"],
        ]) {
          g.beginPath();
          for (let t = 0; t <= 12; t++) {
            let k = t / 12;
            g.lineTo(
              runX(d - 146 + 146 * k) + side * 332 + off * side,
              last.b + 146 * k - (last.h * (1 - k) + h * k) * z + off,
            );
          }
          g.strokeStyle = col;
          g.lineWidth = size;
          g.stroke();
        }
      }
      post(last.a, last.b, last.h, last.style);
    }
    last = { a, b, h, style };
  }
  if (last) post(last.a, last.b, last.h, last.style);
  g.restore();
}
