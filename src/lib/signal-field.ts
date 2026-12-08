// Each lane transmits one letter of our call sign. A dot or dash is one
// physical mark, with extra space between repetitions of the letter.
const MONO = 'ui-monospace, "Cascadia Mono", Consolas, monospace';
const CALL_SIGN = [
  ["H", "...."], ["A", ".-"], ["Z", "--.."], ["Z", "--.."], ["L", ".-.."],
  ["E", "."], ["E", "."], ["L", ".-.."], ["A", ".-"], ["B", "-..."], ["S", "..."],
] as const;

function noise(seed: number) {
  const n = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
}

const streams = Array.from({ length: 100 }, (_, i) => ({
  z: 0.9 + Math.floor(i / 4) * 0.65 + noise(i + 23) * 0.56,
  side: i % 2 === 0 ? -1 : 1,
  offset: 0.85 + noise(i + 2) * 2.8,
  phase: noise(i + 5),
  letter: CALL_SIGN[i % CALL_SIGN.length],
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

  ctx.textAlign = "center";
  // Fade rear lanes before their marks cross a nearer lane.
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
    const pitch = size * 1.34;
    const yFoot = horizon + floor / z;
    const tone = visibility * Math.min(1, 3.5 / z);
    const length = Math.min(32, Math.ceil((lens * 2.9 / z) / pitch));
    const [letter, pattern] = stream.letter;
    const phase = stream.phase * 7 + t * 12;
    ctx.font = `500 ${size.toFixed(1)}px ${MONO}`;
    ctx.fillStyle = "#71d7f7";
    ctx.globalAlpha = tone * 0.76;
    ctx.fillText(letter, x, yFoot + size * 1.35);

    // At the foot of each lane a packet turns the corner and heads into
    // the mark. Distance, not a timer, drives both legs of the trip.
    const route = (stream.phase + t * 2) % 1;
    const k = (1 - route) ** 2;
    ctx.globalAlpha = tone * 0.28;
    ctx.strokeStyle = "#4998cf";
    ctx.beginPath();
    ctx.moveTo(x, yFoot);
    ctx.lineTo(cx + (x - cx) * 0.12, horizon + (yFoot - horizon) * 0.12);
    ctx.stroke();
    const packet = Math.max(1.6, size * 0.32 * k);
    ctx.globalAlpha = tone * Math.sin(route * Math.PI);
    ctx.fillRect(cx + (x - cx) * k - packet / 2, horizon + (yFoot - horizon) * k, packet, 2);
    for (let j = 0; j < length; j++) {
      const y = yFoot - (j + 1 - phase % 1) * pitch;
      if (y < -pitch || y > h + pitch) continue;
      const step = j + Math.floor(phase);
      const symbol = pattern[step % (pattern.length + 2)];
      if (!symbol) continue;
      const crest = Math.max(0, Math.cos(j * 0.48 + stream.phase * 6 + t * 9)) ** 4;
      ctx.globalAlpha = tone * (0.3 + 0.68 * crest);
      ctx.fillStyle = crest > 0.72 ? "#a3f6ff" : stream.side > 0 ? "#39bdeb" : "#497fec";
      const unit = Math.max(1.5, size * 0.21);
      ctx.beginPath();
      const span = symbol === "-" ? unit * 3.8 : unit;
      ctx.roundRect(x - span / 2, y - unit / 2, span, unit, unit / 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
