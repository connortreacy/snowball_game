function book() {
  if (finish) return;
  clearInput();
  $("hint").textContent =
    L === 5
      ? "Steer left and right. Tilt uphill or hold ↑ to brake. Catch 12 of 19 presents, dodge the rocks and reach the sleigh."
      : (course ? "Follow the snowy lane. " : "") +
        "Drag, tilt or use arrow keys. Roll through fresh snow to grow. Ice makes you slide, lights slow you down and oversized objects knock snow off.";
  $("grid").replaceChildren();
  order.forEach((i, index) => {
    let name = levels[i][0],
      btn = document.createElement("button"),
      img = new Image();
    img.src = previews[i];
    img.alt = "";
    if (i === L) btn.setAttribute("aria-current", "true");
    btn.append(img, index + 1 + "  ·  " + name + (won.has(i) ? " ✓" : ""));
    btn.onclick = () => {
      $("book").close();
      if (i !== L || finish || missed) start(i);
    };
    $("grid").append(btn);
  });
  $("book").showModal();
}
$("chapters").onclick = book;
$("closeBook").onclick = () => $("book").close();
$("art").onclick = () => {
  $("book").close();
  clearInput();
  view = !view;
  cameraReset = true;
  $("notice").hidden = true;
  hud();
};
$("restart").onclick = () => {
  $("book").close();
  start(L);
};
$("nextArt").onclick = () => start(nextChapter());
$("win").oncancel = (e) => {
  e.preventDefault();
  $("win").close();
  start(L);
};
$("again").onclick = () => {
  $("win").close();
  start(L);
};
$("next").onclick = () => {
  $("win").close();
  if (L === 5 || missed) {
    start(0);
    book();
  } else start(nextChapter());
};
