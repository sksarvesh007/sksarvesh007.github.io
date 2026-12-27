const clock = document.querySelector("time");
function tick() {
  clock.textContent =
    "Bengaluru · " +
    new Date().toLocaleTimeString("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    }) +
    " IST";
}
tick();
setInterval(tick, 30000);
const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d"),
  w = canvas.width,
  h = canvas.height;
let edition = 1;
function printMountains() {
  let seed = edition * 317;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  ctx.fillStyle = "#e7dfca";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#fc4920";
  ctx.beginPath();
  ctx.arc(1330, 259, 174, 0, Math.PI * 2);
  ctx.fill();
  const shades = [
    "#bfb8a6",
    "#aaa99b",
    "#8d9083",
    "#646b63",
    "#404842",
    "#252c29",
    "#141917",
  ];
  shades.forEach((color, i) => {
    const phase = rand() * 6;
    let y = 0;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x++) {
      y = y * 0.97 + 5 * (rand() - 0.5);
      const slope =
        Math.sin(x * 0.003 + i * 2.7) * 105 +
        Math.cos(x * 0.009 + phase) * 33 +
        Math.cos(x * 0.022 + phase) * 12 +
        Math.sin(x * 0.06 + i) * 5;
      const base = 310 + 54 * i - 145 * Math.cos((3.14 * x) / w) ** 4;
      ctx.lineTo(x, base + slope + y);
    }
    ctx.lineTo(w, h);
    ctx.fill();
  });
  const img = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const grain = (rand() - 0.5) * 48;
    for (let j = 0; j < 3; j++) img.data[i + j] += grain;
  }
  ctx.putImageData(img, 0, 0);
}
printMountains();
document.querySelector("button").onclick = (e) => {
  edition++;
  printMountains();
  e.currentTarget.textContent = "↻  Print " + String(edition).padStart(2, "0");
};
for (const name of [
  "mem0-voice-agent",
  "multi-tool-use-agent",
  "adaptive-rag",
  "codebotica.ai",
]) {
  const a = document.createElement("a");
  a.href = "https://github.com/sksarvesh007/" + name;
  a.textContent = name + " ↗";
  document.querySelector(".more").append(a);
}
