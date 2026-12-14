const levels = [
  ["The Back Garden", 0, 4, "buttons", "teddy", [1, 2, 3, 6, 7, 9], [18, 19]],
  [
    "Across the Fields",
    7,
    5,
    "apples",
    "sledge",
    [1, 2, 6, 8, 9],
    [19, 21, 18],
  ],
  ["The Village", 2, 16, "mittens", "postbox", [0, 3, 4, 8, 11, 13], [20, 18]],
  [
    "The Christmas Market",
    12,
    8,
    "gingerbread friends",
    "bell",
    [9, 10, 11, 13, 14],
    [18, 20],
  ],
  [
    "The Enchanted Woods",
    6,
    14,
    "pine cones",
    "star",
    [7, 8, 9, 10, 15],
    [22, 19, 23],
  ],
  [
    "Sleigh Hill",
    11,
    17,
    "presents",
    "sleigh",
    [8, 10, 12, 13, 14, 15],
    [23, 22, 18],
  ],
  ["The Skating Pond", 10, 4, "baubles", "teddy"],
  ["The Night Train", 8, 3, "bells", "train"],
  ["Alpine Pass", 9, 5, "holly sprigs", "sledge"],
];
const order = [0, 1, 2, 3, 4, 6, 7, 8, 5],
  backgrounds = [24, 25, 26, 27, 28, 29, 38, 39, 40];
const chapterNumber = () => order.indexOf(L) + 1;
const nextChapter = () => order[chapterNumber() % order.length];
const snowfall = () =>
  $("rate").value === "auto"
    ? [52, 26, 42, 34, 19, 70, 24, 16, 12][L]
    : Number($("rate").value);
let remaining = 0,
  timing = false;
const limits = [0, 0, 0, 0, 0, 0, 0, 36, 29];
function advanced() {
  let [, id, final] = levels[L];
  r = 36;
  items = [];
  pets = [];
  ice = [];
  course = false;
  prints = [];
  puffs = [];
  recoil = 0;
  scrollYards = 0;
  launched = missed = false;
  function put(a, b, i = id, kind = "goal") {
    items.push({ x: a, y: b, id: i, kind, prize: kind === "prize" });
  }
  function patch(x, y, w) {
    ice.push({ x, y, w });
  }
  if (L === 6) {
    x = 177;
    y = 625;
    for (let j = 0; j < 10; j++) {
      let angle = PI + ((j + 1) * PI) / 5;
      put(768 + 480 * cos(angle), 634 + 232 * sin(angle));
    }
    patch(768, 626, 661);
    patch(370, 485, 210);
    patch(1160, 766, 209);
    put(768, 620, final, "prize");
    put(445, 670, 15, "extra");
    put(1050, 537, 15, "extra");
    put(584, 554, 31, "extra");
    put(928, 716, 32, "extra");
  } else if (L === 7) {
    x = 179;
    y = 435;
    for (let [a, b] of [
      [340, 421],
      [712, 424],
      [1171, 416],
      [1304, 630],
      [907, 643],
      [521, 605],
      [244, 834],
      [685, 859],
      [1108, 849],
    ])
      put(a, b);
    put(528, 435, 32, "extra");
    put(1011, 456, 15, "extra");
    put(1097, 668, 31, "extra");
    put(405, 796, 15, "extra");
    patch(719, 635, 332);
    patch(1031, 826, 216);
    put(1305, 866, final, "prize");
  } else {
    x = 197;
    y = 802;
    for (let [a, b] of [
      [240, 566],
      [410, 381],
      [567, 641],
      [651, 837],
      [813, 722],
      [924, 415],
      [1090, 563],
      [1222, 818],
    ])
      put(a, b);
    for (let [a, b] of [
      [414, 700],
      [720, 475],
      [978, 789],
      [1230, 454],
    ]) {
      put(a, b, 31, "extra");
      items.at(-1).solid = true;
    }
    patch(524, 530, 223);
    patch(876, 616, 265);
    patch(1192, 700, 183);
    put(660, 692, 15, "extra");
    put(1090, 429, 15, "extra");
    put(1360, 589, final, "prize");
  }
  goal = items.filter((o) => o.kind === "goal").length;
}
function timer(dt, engaged) {
  if (!remaining) return false;
  if (engaged) timing = true;
  if (!timing) return false;
  let prev = Math.ceil(remaining);
  remaining = Math.max(0, remaining - dt);
  if (Math.ceil(remaining) !== prev) {
    hud();
    if (remaining <= 5) tone(523, 0.1, 0.045);
  }
  if (remaining > 0) return false;
  missed = true;
  clearInput();
  tone(196, 0.47, 0.05);
  $("ribbon").textContent = levels[L][0];
  $("prize").src = images[levels[L][1]].src;
  $("result").textContent = "Time for another go?";
  $("summary").textContent =
    got === goal
      ? "All collected! Now try to reach the " + levels[L][4] + " in time."
      : "You found " +
        got +
        " of " +
        goal +
        ". The clock starts when you move.";
  $("again").textContent = "Try again";
  $("next").textContent = "Choose a chapter";
  $("win").showModal();
  return true;
}
