function prop(o) {
  if (o.kind === "pet") return animal(o);
  let s = sizes[o.id],
    a = o.x,
    b = o.y,
    h = 0;
  oval(a + 4, b, s * 0.44, s * 0.13, "#586d9922");
  oval(a, b, s * 0.33, s * 0.08, "#4b49662b");
  let cy = b - s * 0.39 - h;

  if (o.prize && got === goal) {
    cy += sin(clock * 4) * 6;
    for (let i = 0; i < 7; i++)
      spark(
        a + cos((i * 6.28) / 7 + clock) * s * 0.67,
        cy + sin((i * 6.28) / 7 + clock) * s * 0.56,
        9 + sin(clock * 4 + i) * 4,
      );
  }
  g.save();
  if (o.flip) {
    g.translate(2 * a, 0);
    g.scale(-1, 1);
  }
  sprite(
    o.id,
    a,
    cy,
    s,
    o.kind === "pet" ? sin(clock * 2 + o.phase) * 0.043 : 0,
  );
  g.restore();
  if (o.id === 15) {
    for (let i = 0; i < 6; i++) {
      let angle = (i * PI) / 3;
      g.shadowBlur = 9;
      g.shadowColor = "#ffda6a";
      oval(
        a + cos(angle) * 29,
        cy + sin(angle) * 23,
        3,
        3,
        ["#ffba35", "#ef4943", "#7fceaa"][i % 3],
      );
    }
    g.shadowBlur = 0;
  }
  if (o.kind === "goal" && got < goal)
    spark(a + s * 0.44, cy - s * 0.37, 6 + 2 * sin(clock * 3 + o.phase));
}
