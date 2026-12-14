function check(value, message) {
  if (!value) throw Error(message);
}
for (const n of order) {
  start(n);
  check(!items.some((o) => o.id === 31 || o.id === 33), "terrain in inventory");
  check(
    rocks.every((o) => o.solid),
    "loose rock",
  );
}
start(0);
let stone = rocks[0];
check(stone, "missing garden rock");
pets = [];
items = [];
r = 92;
x = stone.x + 16;
y = stone.y;
let oldX = stone.x,
  oldY = stone.y;
update(1 / 60);
check(
  rocks[0] === stone &&
    stone.x === oldX &&
    stone.y === oldY &&
    vx > 0 &&
    !total &&
    !stuck.length,
  "rock pickup",
);
check(Math.abs((r / 92) ** 3 - 0.9) < 0.0001, "rock penalty");
start(6);
let sheet = ice[0];
items = [];
pets = [];
x = sheet.x;
y = sheet.y;
let radius = r;
keys.add("right");
for (let i = 0; i < 20; i++) update(1 / 60);
check(
  slippery(x, y) && r === radius && ice[0] === sheet,
  "ice should remain slippery and provide no snow",
);
start(0);
let rabbit = { id: 19, x: x + 225, y, hop: 0 };
pets = [rabbit];
stuck = [
  { id: 7, bonus: false },
  { id: 1, bonus: true },
];
got = 1;
for (let i = 0; i < 100 && !rabbit.chew; i++) {
  movePets(1 / 60);
  interactWithPets(1 / 60);
}
check(
  rabbit.chew > 0 && stuck.length === 1 && stuck[0].id === 7 && got === 1,
  "rabbit stole a goal or missed the carrot",
);
for (let id of [20, 21, 22, 23]) {
  start(0);
  let chase = id === 20 || id === 22;
  pets = [{ id, x: x + (chase ? 242 : 25), y, hop: 0 }];
  for (let i = 0; i < 100 && !recoil; i++) {
    movePets(1 / 60);
    interactWithPets(1 / 60);
  }
  check(vx < 0 && recoil > 0 && r === 32, "animal contact " + id);
}
start(0);
let robin = { id: 18, x: x - 10, y };
pets = [robin];
interactWithPets(0.01);
check(robin.riding > 0, "robin should ride");
interactWithPets(3.6);
check(!robin.riding && robin.hop && robin.cooldown, "robin should leave");
start(0);
let widths = [];
sprite = (id, a, b, w) => widths.push(w);
stuck = [
  { id: 3, v: [0.8, 0, 0.6] },
  { id: 0, v: [0.8, 0, -0.6] },
];
drawPickups(0, false);
drawPickups(0, true);
check(
  widths[0] === sizes[0] && widths[1] === sizes[3],
  "attachments changed size",
);
for (let dir of [0, 1]) {
  start(0);
  vy = 215;
  for (let j = 0; j < 120; j++) {
    weatherStep(1 / 60, () => dir);
    windPush(1 / 60, false, true, false);
  }
  check(
    Math.sign(vx) === (dir ? 1 : -1) &&
      Math.sign(wind.offset) === Math.sign(vx),
    "wind disagrees",
  );
  let before = wind.offset;
  weatherStep(0);
  check(wind.offset === before, "unpaused snowfall");
}
