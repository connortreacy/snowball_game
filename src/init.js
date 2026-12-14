const $ = (id) => document.getElementById(id),
  c = document.querySelector("canvas"),
  g = c.getContext("2d"),
  images = ASSET_DATA.map((src) => {
    let i = new Image();
    i.src = src;
    return i;
  });
