import vm from "node:vm";
import { readFileSync } from "node:fs";
import { scripts } from "./build.mjs";
function el() {
  return {
    showModal() {},
    getContext: () => ({
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    }),
    querySelector: () => ({}),
    style: {},
    value: "0",
    append() {},
    setAttribute() {},
  };
}
for (let file of ["chapters", "mechanics", "settings", "winter"]) {
  const elements = new Map();
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, el());
      return elements.get(id);
    },
    querySelector: el,
    createElement: el,
  };
  const context = {
    document,
    Image: class {},
    console,
    setTimeout,
    clearTimeout,
  };
  vm.runInNewContext(
    scripts(true) + "\n;\n" + readFileSync("tests/" + file + ".js", "utf8"),
    context,
    { filename: file + ".js", timeout: 60000 },
  );
  console.log(file + " passed");
}
