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

document.querySelector("#keys").onclick = () =>
  document.querySelector("#help").showModal();

const theme = document.querySelector("#theme");
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
let preference;
try {
  preference = localStorage.getItem("theme");
} catch {}
function applyTheme() {
  const night = preference ? preference === "night" : systemTheme.matches;
  document.documentElement.toggleAttribute("data-night", night);
  theme.setAttribute("aria-pressed", String(night));
  window.dispatchEvent(new Event("themechange"));
}
theme.onclick = () => {
  preference = document.documentElement.hasAttribute("data-night")
    ? "day"
    : "night";
  try {
    localStorage.setItem("theme", preference);
  } catch {}
  applyTheme();
};
systemTheme.addEventListener("change", applyTheme);
applyTheme();

const photo = document.querySelector("#photo");
for (const button of document.querySelectorAll(".snapshot")) {
  button.onclick = () => {
    photo
      .querySelector("img")
      .replaceWith(button.querySelector("img").cloneNode());
    for (const caption of photo.querySelectorAll("figcaption"))
      caption.hidden = caption.id !== button.dataset.credit;
    photo.showModal();
  };
}
const clip = document.querySelector("#clip");
const player = document.querySelector("#track audio");
const choose = document.querySelector("#choose");
choose.onclick = () => clip.click();
clip.onchange = () => {
  if (!clip.files.length) return;
  if (player.src) URL.revokeObjectURL(player.src);
  player.src = URL.createObjectURL(clip.files[0]);
  player.hidden = false;
  choose.textContent = "Change audio";
  player.play().catch(() => {}); // Native controls remain available if autoplay is blocked.
};
