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
      update(1 / 60);
    }
  } else
    for (let o of path) {
      target = o;
      for (let j = 0; j < 600 && !o.taken; j++) update(1 / 60);
      if (!o.taken) {
        console.log("stuck", n, o, x, y, r);
        break;
      }
    }

  if (!finish) console.log({ got, x, y, r, scrollYards, missed, target });
  if (!finish) throw Error("chapter unfinished " + n);
  console.log(L, got, goal, r, finish, remaining);
}
