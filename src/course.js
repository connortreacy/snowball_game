let ice = [],
  puffs = [],
  course = false,
  recoil = 0;
sizes[31] = 124;
sizes[32] = 142;
function lane(a) {
  let t = clamp((a - 170) / 1190, 0, 1);
  return L === 4 ? 618 + 134 * cos(3 * PI * t) : 615 + 109 * cos(2 * PI * t);
}
function widthAt(a) {
  return L === 4 ? 152 + 13 * cos(a * 0.016) : 182;
}
function slippery(a, b) {
  return ice.some(
    (p) => ((a - p.x) / p.w) ** 2 + ((b - p.y) / (p.w * 0.59)) ** 2 < 0.222,
  );
}
