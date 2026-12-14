// Repeatable gusts exercise the same random weather transitions as live play.
for (let state of [23, 8031]) {
  function step() {
    update(1 / 60);
    weatherStep(1 / 60, () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    });
  }
  for (let n = 0; n < 9; n++) {
    start(n);
    let path = items
      .filter((o) => o.kind === "goal")
      .concat(items.find((o) => o.prize));
    if (n === 5) {
      for (let j = 0; j < 3000 && !finish && !missed; j++) {
        target =
          items.find((o) => o.kind === "goal" && o.y >= y - 15) ||
          items.find((o) => o.prize);
        step();
      }
    } else
      for (let o of path) {
        target = o;
        for (let j = 0; j < 600 && !o.taken; j++) step();
        if (!o.taken) {
          console.log("stuck", n, o, x, y, r);
          break;
        }
      }

    if (!finish) console.log({ got, x, y, r, scrollYards, missed, target });
    if (!finish) throw Error("chapter unfinished " + n);
    console.log(L, got, goal, r, finish, remaining);
  }
}
