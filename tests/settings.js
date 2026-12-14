$("rate").value = "auto";
const weather = new Set();
for (let i = 0; i < 9; i++) {
  start(order[i]);
  if (chapterNumber() !== i + 1 || nextChapter() !== order[(i + 1) % 9])
    throw Error("Chapter sequence");
  weather.add(snowfall());
}
if (weather.size !== 9)
  throw Error("Every chapter should have distinct snowfall");
start(5);
if (
  depth(y + 560) >= depth(y + 180) ||
  depth(y + 180) >= depth(y) ||
  depth(y) !== 1
)
  throw Error("Hill depth reversed");
for (let i of [7, 8]) {
  start(i);
  let initial = remaining;
  update(0.01);
  if (remaining !== initial) throw Error("Timer started early");
  timer(initial + 1, true);
  if (!missed) throw Error("Timeout missing");
  start(i);
  if (missed || remaining !== initial) throw Error("Retry failed");
}
start(0);
const distance = (withLights) => {
  start(0);
  r = 59;
  items = [];
  pets = [];
  if (withLights) lights({ x: x + 66, y });
  let first = x;
  keys.add("right");
  for (let j = 0; j < 36; j++) update(1 / 60);
  return x - first;
};
if (distance(true) > distance(false) * 0.65)
  throw Error("Insufficient wire drag");
