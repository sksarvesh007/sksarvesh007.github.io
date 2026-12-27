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
let edition = 1,
  palette = 0;
const colors = [
  [
    "#ece4d2",
    "#e5d9be",
    "#fc4920",
    "#bfb8a6",
    "#aaa99b",
    "#8d9083",
    "#646b63",
    "#404842",
    "#252c29",
    "#141917",
  ],
  [
    "#999cdc",
    "#ffd7ab",
    "#ffefbf",
    "#e6a088",
    "#ce7d82",
    "#a8627c",
    "#7a567e",
    "#584563",
    "#363353",
    "#212339",
  ],
  [
    "#101337",
    "#4464a8",
    "#fff9cf",
    "#5f7db5",
    "#4a61a0",
    "#3b5087",
    "#253872",
    "#182858",
    "#10193e",
    "#060b23",
  ],
];
const sun = document.querySelector("#sun");
const label = document.querySelector("#edition");
const relief = document.createElement("canvas");
relief.width = w;
relief.height = h;
function seeded(value) {
  let seed = value;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function paint() {
  const [top, bottom, orb] = colors[palette];
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.77);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const random = seeded(edition * 103);
  if (palette === 2) {
    ctx.fillStyle = "#fff9d4";
    for (let i = 0; i < 360; i++) {
      const r = 0.5 + random() * 2;
      ctx.fillRect(random() * w, random() * h * 0.6, r, r);
    }
  }
  const x = Number(sun.value) / 100;
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(
    w * x,
    160 + 500 * (x - 0.55) ** 2,
    palette === 2 ? 92 : 158,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  if (palette !== 2) {
    ctx.strokeStyle = "#37312b";
    ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const bx = 485 + random() * 360,
        by = 118 + random() * 80,
        r = 6 + random() * 12;
      ctx.beginPath();
      ctx.moveTo(bx - r, by - r * 0.36);
      ctx.quadraticCurveTo(bx - r * 0.4, by - r * 0.3, bx, by + r * 0.3);
      ctx.quadraticCurveTo(bx + r * 0.4, by - r * 0.33, bx + r, by - r * 0.5);
      ctx.stroke();
    }
  }
  ctx.drawImage(relief, 0, 0);
  canvas.setAttribute(
    "aria-label",
    ["Dawn", "Dusk", "Moonlight"][palette] +
      " over seven layers of mountains, print " +
      edition,
  );
}
function printMountains() {
  const rand = seeded(edition * 317);
  const ink = relief.getContext("2d");
  ink.clearRect(0, 0, w, h);
  colors[palette].slice(3).forEach((color, i) => {
    const phase = rand() * 6;
    let y = 0;
    ink.fillStyle = color;
    ink.beginPath();
    ink.moveTo(0, h);
    for (let x = 0; x <= w; x++) {
      y = y * 0.97 + 5 * (rand() - 0.5);
      const slope =
        Math.sin(x * 0.003 + i * 2.7 + (edition - 1) * 1.4) * 105 +
        Math.cos(x * 0.009 + phase) * 33 +
        Math.cos(x * 0.022 + phase) * 12 +
        Math.sin(x * 0.06 + i) * 5;
      ink.lineTo(
        x,
        310 + 54 * i - 145 * Math.cos((Math.PI * x) / w) ** 4 + slope + y,
      );
    }
    ink.lineTo(w, h);
    ink.fill();
  });
  const img = ink.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const grain = (rand() - 0.5) * 46;
    for (let j = 0; j < 3; j++) img.data[i + j] += grain;
    if (!img.data[i + 3]) {
      img.data[i] = img.data[i + 1] = img.data[i + 2] = grain > 0 ? 255 : 0;
      img.data[i + 3] = Math.abs(grain) * 0.7;
    }
  }
  ink.putImageData(img, 0, 0);
  paint();
}
printMountains();
sun.oninput = paint;
document.querySelector("#print").onclick = () => {
  edition++;
  printMountains();
  label.textContent = "Print " + String(edition).padStart(2, "0");
};
document.querySelector("#save").onclick = () => {
  const link = document.createElement("a");
  link.download = "sarvesh-landscape-" + edition + ".png";
  link.href = canvas.toDataURL();
  link.click();
};
function group(selector, select) {
  const buttons = document.querySelectorAll(selector + " button");
  buttons.forEach(
    (button, i) =>
      (button.onclick = () => {
        for (const other of buttons)
          other.setAttribute("aria-pressed", String(other === button));
        select(i, button.textContent);
      }),
  );
}
group("#colors", (i) => {
  palette = i;
  printMountains();
});
group(".filter", (i, name) => {
  for (const project of document.querySelectorAll(".project"))
    project.hidden =
      i !== 0 && project.querySelector("em").textContent !== name;
});
const copy = document.querySelector("#copyEmail");
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(
      document.querySelector(".email").textContent.trim(),
    );
    copy.textContent = "Copied";
  } catch {
    copy.textContent = "Select the address to copy";
  }
  setTimeout(() => (copy.textContent = "Copy email"), 2200);
};

const tribute = document.querySelector("#tribute");
const galleryLabels = [
  "Crossings · A Death Stranding tribute",
  "Echoes · A Low Roar tribute",
  "Landscape studio",
];
const pictures = [
  ["crossings.webp", tribute.alt],
  [
    "echoes.webp",
    "A reindeer and a distant figure reflected in an Icelandic lagoon beneath a copper sun.",
  ],
];
let selected = 0;
group(".switcher", (index) => {
  selected = index;
  tribute.hidden = index === 2;
  document.querySelector(".land").hidden = index !== 2;
  document.querySelector(".controls").hidden = index !== 2;
  if (index < 2) {
    tribute.src = pictures[index][0];
    tribute.alt = pictures[index][1];
    tribute.dataset.index = index;
  }
});
const modal = document.querySelector("#printView");
document.querySelector("#expand").onclick = () => {
  const enlarged = document.querySelector("#enlarged");
  document.querySelector("#caption").textContent = galleryLabels[selected];
  enlarged.src = selected === 2 ? canvas.toDataURL() : tribute.src;
  enlarged.alt =
    selected === 2 ? canvas.getAttribute("aria-label") : tribute.alt;
  modal.showModal();
};
document.querySelector("#closePrint").onclick = () => modal.close();
