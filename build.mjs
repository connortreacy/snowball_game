import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const encoded = (f) =>
  readFileSync(new URL("assets/" + f, import.meta.url)).toString("base64");
const { files, assets } = JSON.parse(read("manifest.json"));
export function scripts(test = false) {
  const images = test
    ? assets
    : assets.map(
        (f) => "data:image/" + f.split(".").pop() + ";base64," + encoded(f),
      );
  return files
    .filter((f) => !test || f !== "boot")
    .map((f) => read("src/" + f + ".js"))
    .join("\n;\n")
    .replace("ASSET_DATA", () => JSON.stringify(images));
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const css = read("src/game.css")
    .replace("FONT_BYTES", () => encoded("Caveat.woff2"))
    .replace("FONT_LICENSE", () => read("assets/OFL.txt"));
  const html = read("src/index.html")
    .replace("/* CSS */", () => css)
    .replace("/* GAME */", () => scripts());
  if (
    !html.includes("requestAnimationFrame(frame)") ||
    !html.includes("data:font/woff2;base64,d09")
  )
    throw Error("Incomplete build");
  mkdirSync("dist", { recursive: true });
  writeFileSync("dist/index.html", html);
  console.log(
    "Built dist/index.html with " + assets.length + " embedded images.",
  );
}
