const previews = [];
function previewsFromScenes() {
  let little = document.createElement("canvas");
  little.width = 468;
  little.height = 312;
  let context = little.getContext("2d");
  for (let i of order) {
    start(i);
    if (i === 5) drawHill();
    else g.drawImage(images[backgrounds[i]], 0, 0, 1536, 1024);
    scenery();
    for (let o of [
      ...items,
      ...rocks,
      ...pets.filter((o) => !o.riding),
      { x, y, player: true },
    ].sort((a, b) => a.y - b.y))
      drawAtDepth(o, false);
    context.drawImage(c, 0, 0, 468, 312);
    previews[i] = little.toDataURL("image/jpeg", 0.89);
  }
}
