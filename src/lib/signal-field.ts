// A forward camera move through two banks of data. All coordinates and bytes
// are functions of distance, so scrubbing backwards retraces the exact shot.
const MONO = 'ui-monospace, "Cascadia Mono", Consolas, monospace';
const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");
const BYTES = Array.from({ length: 256 }, (_, i) => hex(i));

function noise(seed: number) {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
}

const streams = Array.from({ length: 100 }, (_, i) => ({
  z: 0.9 + Math.floor(i / 4) * 0.65 + noise(i + 23) * 0.56,
  side: i % 2 === 0 ? -1 : 1,
  offset: 0.85 + noise(i + 2) * 2.8,
  phase: noise(i + 5),
  bytes: Array.from({ length: 32 }, (_, j) => BYTES[Math.floor(noise(i * 43 + j) * 256)]),
})).sort((a, b) => a.z - b.z);

export function drawSignalField(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.clearRect(0, 0, w, h);
  const travel = 8 * t;
  const cx = w * 0.5;
  const horizon = h * 0.51;
  const lens = Math.min(h * 0.96, w * 1.03);
  const fx = w * 0.65;
  const floor = lens * 0.77;

  // Etched conductors on the floor; some lanes carry a brighter signal.
  ctx.lineWidth = 1;
  const rail = (color: string) => {
    const fade = ctx.createLinearGradient(0, horizon, 0, h);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(0.38, color);
    return fade;
  };
  const dimRail = rail("#153955");
  const litRail = rail("#216a96");
  for (let lane = -10; lane <= 10; lane++) {
    const dx = lane * w * 0.16;
    ctx.strokeStyle = Math.abs(lane) === 2 ? litRail : dimRail;
    ctx.beginPath();
    ctx.moveTo(cx, horizon);
    ctx.lineTo(cx + dx * 2, horizon + floor * 2);
    ctx.stroke();
  }
  for (let i = 19; i > 0; i--) {
    const z = i * 0.65 - travel;
    if (z < 0.4) continue;
    const y = horizon + floor / z;
    if (y > h) continue;
    ctx.fillStyle = "#0e2b45";
    ctx.fillRect(0, y, w, 1);
    for (const lane of [-4, -2, 2, 4]) {
      ctx.fillStyle = i % 3 === 0 ? "#52c8eb" : "#1c6890";
      const size = Math.max(1, 5 / z);
      ctx.fillRect(cx + lane * w * 0.16 / z - size, y - size / 2, 2 * size, size);
    }
  }

  // Calibration rings around the vector brand mark at the vanishing point.
  const radius = Math.min(w * 0.21, h * 0.26) / (3.4 - 2.8 * t);
  ctx.save();
  ctx.translate(cx, horizon);
  ctx.globalAlpha = Math.min(1, 0.12 + t * 1.8);
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.4);
  halo.addColorStop(0, "rgba(36, 159, 201, 0.20)");
  halo.addColorStop(0.7, "rgba(13, 69, 130, 0.14)");
  halo.addColorStop(1, "transparent");
  ctx.fillStyle = halo;
  ctx.fillRect(-radius * 1.4, -radius * 1.4, radius * 2.8, radius * 2.8);
  for (const direction of [-1, 1]) {
    ctx.save();
    ctx.rotate(direction * (0.25 + t * 0.85));
    ctx.strokeStyle = direction > 0 ? "#2986cf" : "#76dfff";
    const r = radius * (direction > 0 ? 1 : 0.82);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, a + 0.07, a + 0.84);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.strokeStyle = "#367cab";
  ctx.beginPath();
  for (let i = 0; i < 48; i++) {
    const angle = i * Math.PI / 24;
    const x = Math.cos(angle) * radius, y = Math.sin(angle) * radius;
    const end = i % 4 === 0 ? 1.13 : 1.07;
    ctx.moveTo(x * 1.045, y * 1.045);
    ctx.lineTo(x * end, y * end);
  }
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = "center";
  // Fade rear columns before their letters cross a nearer column's ink.
  const occupied: { x: number; halfWidth: number }[] = [];
  for (const stream of streams) {
    const z = stream.z - travel;
    if (z < 0.45) continue;
    const x = cx + stream.side * stream.offset * fx / z;
    if (x < -40 || x > w + 40) continue;
    const size = Math.max(8, Math.min(38, lens * 0.059 / z));
    const halfWidth = size * 0.64;
    let visibility = 1;
    for (const near of occupied) {
      const gap = Math.abs(near.x - x) - near.halfWidth - halfWidth;
      visibility = Math.min(visibility, Math.max(0, gap / (size * 0.75)));
    }
    // Include even occluded columns so depth sorting stays stable in motion.
    occupied.push({ x, halfWidth });
    if (visibility <= 0) continue;
    const pitch = size * 1.62;
    const yFoot = horizon + floor / z;
    const tone = visibility * Math.min(1, 3.5 / z);
    const length = Math.min(stream.bytes.length, Math.ceil((lens * 2.9 / z) / pitch));
    const phase = stream.phase + t * 4;
    ctx.font = `500 ${size.toFixed(1)}px ${MONO}`;
    ctx.fillStyle = "#318ccc";
    ctx.globalAlpha = tone * 0.42;
    ctx.fillRect(x - size, yFoot + 3, 2 * size, 1);
    for (let j = 0; j < length; j++) {
      const y = yFoot - (j + 1 - phase % 1) * pitch;
      if (y < -pitch || y > h + pitch) continue;
      const row = (j + Math.floor(phase)) % stream.bytes.length;
      const head = row % 9 === 2;
      ctx.globalAlpha = tone * (head ? 0.98 : 0.48 + 0.19 * Math.cos(row));
      ctx.fillStyle = head ? "#95ecff" : stream.side > 0 ? "#3da8ee" : "#528cfa";
      ctx.fillText(stream.bytes[row], x, y);
    }
  }
  ctx.globalAlpha = 1;
}
