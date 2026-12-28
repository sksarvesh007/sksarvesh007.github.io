// The background is baked from the same camera and mesh as the WebGL scene.
export function paintLayer(canvas, image, camera, screen, objects) {
  const { night, level, parcel, cloud, sun, drops, flowers } = objects;
  const ctx = canvas.getContext("2d");
  const scale = canvas.clientWidth / (camera.right * 2);
  ctx.setTransform(
    canvas.width / canvas.clientWidth,
    0,
    0,
    canvas.height / canvas.clientHeight,
    0,
    0,
  );
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  const ellipse = (x, y, rx, ry, light, dark) => {
    const paint = ctx.createRadialGradient(
      x - rx * 0.32,
      y - ry * 0.42,
      0,
      x,
      y,
      Math.max(rx, ry),
    );
    paint.addColorStop(0, light);
    paint.addColorStop(1, dark);
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    ctx.fill();
  };
  const [sx, sy] = screen(sun);
  ellipse(
    sx,
    sy,
    0.91 * scale,
    0.91 * scale,
    night ? "#ffffff" : "#ffeb76",
    night ? "#bbd9ff" : level > 0.5 ? "#ffae2e" : "#e6562b",
  );
  if (image.naturalWidth) {
    ctx.save();
    ctx.filter = night
      ? "brightness(" +
        (0.24 + level * 0.32) +
        ") saturate(.7) hue-rotate(32deg)"
      : "brightness(" + (0.56 + level * 0.5) + ")";
    ctx.drawImage(
      image,
      canvas.clientWidth / 2 - 12 * scale,
      canvas.clientHeight / 2 - 9 * scale,
      24 * scale,
      18 * scale,
    );
    ctx.restore();
  }
  const [cx, cy] = screen(cloud);
  for (const [dx, dy, size] of [
    [-1, 0, 0.48],
    [0.87, 0, 0.54],
    [-0.55, 0, 0.65],
    [0.17, -0.22, 0.84],
  ]) {
    ellipse(
      cx + dx * scale,
      cy + dy * scale,
      size * scale,
      size * 0.83 * scale,
      night ? "#a4b3dd" : "#fffef4",
      night ? "#64678d" : "#d8c8c2",
    );
  }
  if (drops.visible)
    for (const drop of drops.children) {
      const [x, y] = screen(drop);
      ellipse(x, y, 0.03 * scale, 0.13 * scale, "#b7ecff", "#4386bb");
    }
  const [px, py] = screen(parcel, -0.77);
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#453d31";
  ctx.fillRect(-0.07, -0.86, 0.14, 0.64);
  ctx.fillStyle = "#ec9e14";
  ctx.beginPath();
  ctx.roundRect(-0.62, -0.5, 1.24, 1, 0.14);
  ctx.fill();
  ctx.fillStyle = "#ffefd5";
  ctx.fillRect(-0.09, -0.5, 0.18, 1);
  ctx.fillRect(-0.62, -0.05, 1.24, 0.15);
  ctx.restore();
  for (const flower of flowers) {
    const [x, y] = screen(flower, 0.5);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flower.scale.x / 1.18, flower.scale.x / 1.18);
    ctx.translate(-x, -y);
    for (let i = 0; i < 5; i++)
      ellipse(
        x + Math.cos(i * 1.257) * scale * 0.14,
        y + Math.sin(i * 1.257) * scale * 0.14,
        0.11 * scale,
        0.11 * scale,
        "#fff4dd",
        "#ee6969",
      );
    ellipse(x, y, scale * 0.1, scale * 0.1, "#fff9da", "#ffba13");
    ctx.restore();
  }
}
