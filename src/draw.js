function oval(a, b, w, h, col) {
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(a, b, w, h, 0, 0, 7);
  g.fill();
}
function sprite(id, a, b, size, angle = 0) {
  let im = images[id],
    k = size / Math.max(im.width, im.height);
  g.save();
  g.translate(a, b);
  g.rotate(angle);
  g.drawImage(
    im,
    (-im.width * k) / 2,
    (-im.height * k) / 2,
    im.width * k,
    im.height * k,
  );
  g.restore();
}
function spark(a, b, s) {
  g.save();
  g.translate(a, b);
  g.shadowColor = "#e89314";
  g.shadowBlur = 9;
  g.fillStyle = "#fff5ab";
  g.beginPath();
  for (let j = 0; j < 8; j++) {
    let k = j % 2 ? 0.24 : 1;
    g.lineTo(s * cos((j * PI) / 4) * k, s * sin((j * PI) / 4) * k * 1.35);
  }
  g.fill();
  g.restore();
}
