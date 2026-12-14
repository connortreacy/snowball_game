const codes = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right",
};
onkeydown = (e) => {
  if (e.code === "Escape" && !$("book").open && !$("win").open && !finish) {
    e.preventDefault();
    book();
    return;
  }
  if (
    codes[e.code] &&
    !$("book").open &&
    !$("win").open &&
    !view &&
    e.target.tagName !== "SELECT"
  ) {
    keys.add(codes[e.code]);
    taps.add(codes[e.code]);
    e.preventDefault();
  }
};
onkeyup = (e) => keys.delete(codes[e.code]);
onblur = clearInput;
$("rate").onchange = () => $("rate").blur();
function aim({ clientX, clientY }) {
  target = {
    clientX,
    clientY,
    x: clientX / scale + ox,
    y: clientY / scale + oy,
  };
}
c.onpointerdown = (e) => {
  if (!view) {
    c.setPointerCapture(e.pointerId);
    aim(e);
  }
};
c.onpointermove = (e) => {
  if (c.hasPointerCapture(e.pointerId)) aim(e);
};
c.onlostpointercapture = () => (target = null);
