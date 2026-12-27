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
