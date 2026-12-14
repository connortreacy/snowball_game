function clearInput() {
  keys.clear();
  taps.clear();
  target = null;
  vx = vy = 0;
}
function hud() {
  let [name, id, final, noun, thing] = levels[L],
    ready = got === goal;
  $("chapter").textContent =
    "Chapter " + chapterNumber() + " of 9  ·  The Biggest Snowball Ever";
  $("name").textContent = name;
  $("mission").innerHTML = view
    ? name
    : '<img alt="' +
      (ready ? thing : noun) +
      '" src="' +
      images[ready ? final : id].src +
      '">' +
      (ready ? "Find the " + thing : got + " / " + goal);
  if (remaining && !view)
    $("mission").append(" · " + Math.ceil(remaining) + "s");
  $("art").querySelector("span").textContent = view ? "Play" : "Artwork";
  $("art").setAttribute("aria-label", view ? "Play" : "View artwork");
  $("nextArt").hidden = !view;
  $("weather").hidden = $("restart").hidden = view;
  $("art").style.background = view ? "#e0dfca" : "";
}
