import { geoOrthographic, geoPath, geoInterpolate, type GeoPermissibleObjects } from "d3-geo";
import coordinates from "./orbit-land.json";
import { drawOrbitPanel } from "./orbit-panels";
import { createOrbitCamera } from "./orbit-camera";
import { concept2OrbitSteps } from "./concept2-content";

type Ink = CanvasRenderingContext2D;
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const land: GeoPermissibleObjects = { type: "MultiPolygon", coordinates };
const hubs: [number, number][] = [[-122, 38], [-74, 41], [-46, -23], [-1, 51], [104, 1], [139, 36], [151, -34]];
const routes = [[0, 1], [0, 5], [1, 2], [1, 3], [3, 4], [4, 6]].map(([a, b]) => ({
  line: { type: "LineString" as const, coordinates: [hubs[a], hubs[b]] },
  at: geoInterpolate(hubs[a], hubs[b]),
}));

function noise(i: number) {
  const n = Math.sin(i * 91.7 + 4.3) * 43758.5453;
  return n - Math.floor(n);
}

function spherePoint(lon: number, lat: number) {
  const cl = Math.cos(lat * RAD);
  return [cl * Math.sin(lon * RAD), Math.sin(lat * RAD), cl * Math.cos(lon * RAD)];
}

// Stagger latitude bands and jitter the vertices slightly: a triangulated
// communications net, rather than a latitude/longitude cage.
const cols = 50, rows = 26;
const mesh = Array.from({ length: cols * rows }, (_, i) => {
  const row = Math.floor(i / cols);
  return spherePoint((i % cols + (row % 2) / 2 + (noise(i) - 0.5) * 0.64) * 360 / cols,
    -86 + (row + (noise(i + 3) - 0.5) * 0.58) * 172 / (rows - 1));
});
const edges: [number, number][] = [];
for (let i = 0; i < mesh.length; i++) {
  const row = Math.floor(i / cols), col = i % cols;
  edges.push([i, row * cols + (col + 1) % cols]);
  if (row + 1 < rows) {
    edges.push([i, i + cols], [i, (row + 1) * cols + (col + (row % 2 ? 1 : cols - 1)) % cols]);
  }
}

function backdrop(c: Ink, w: number, h: number, cx: number, cy: number, r: number) {
  const glow = c.createRadialGradient(cx, cy, r * 0.3, cx, cy, Math.max(w, h) * 0.77);
  glow.addColorStop(0, "#0b2643"); glow.addColorStop(0.52, "#041020"); glow.addColorStop(1, "#01040b");
  c.fillStyle = glow; c.fillRect(0, 0, w, h);
  // Quiet, single-character data columns behind the Earth.
  const count = Math.ceil(w / 22);
  c.font = `${Math.max(7, r * 0.034)}px ui-monospace, monospace`;
  for (let i = 0; i < count; i++) {
    const height = h * (0.18 + noise(i + 12) * 0.43);
    c.fillStyle = `rgba(62,157,251,${0.06 + noise(i) * 0.13})`;
    for (let y = -noise(i) * 10, j = 0; y < height; y += Math.max(10, r * 0.053), j++) {
      c.fillText(["1", "·", "0", ":", "+"][(i * 13 + j * 7) % 5], (i + noise(i)) * w / count, y);
    }
  }
  // Project a floor of hexagonal cells. Draw three edges per cell so shared
  // edges don't get twice the ink.
  const line = new Path2D();
  for (let row = 0; row < 20; row++) {
    const z = 3.8 + row * 1.5;
    for (let col = -23; col <= 23; col++) {
      const u = (col + (row % 2) / 2) * Math.sqrt(3);
      if (Math.abs(u / z) * r * 2 > w * 0.7 + r) continue;
      for (let k = 0; k < 4; k++) {
        const a = (k * 60 - 90) * RAD;
        const d = z + Math.sin(a);
        const x = cx + (u + Math.cos(a)) * r * 1.44 / d, y = cy + r * 6.8 / d;
        if (k === 0) line.moveTo(x, y); else line.lineTo(x, y);
      }
    }
  }
  const floorInk = c.createLinearGradient(0, cy, 0, h);
  floorInk.addColorStop(0, "transparent"); floorInk.addColorStop(0.38, "#163b5c"); floorInk.addColorStop(1, "#0b2841");
  c.strokeStyle = floorInk; c.lineWidth = 0.85; c.stroke(line);
}

export function createSystemOrbit(c: Ink) {
  const projection = geoOrthographic().clipAngle(90).precision(0.6);
  const geo = geoPath(projection, c);
  const xyz = new Float32Array(mesh.length * 3);
  const bg = document.createElement("canvas");
  let lastLayout = "";

  return (w: number, h: number, progress: number, compact: boolean, copyGutter: number) => {
    if (w < 1 || h < 1) return;
    const n = concept2OrbitSteps.length;
    // Open with Website and CRM both on the near side, as in the reference.
    // From the second chapter on, each screen is face-on at its chapter midpoint.
    const chapter = progress * n;
    const phase = chapter < 1 ? 0.38 + 0.12 * chapter ** 3 : Math.min(n - 1, chapter - 0.5);
    const available = w - copyGutter;
    const cx = copyGutter + available / 2, cy = h * 0.425;
    const r = Math.min(available * (compact ? 0.235 : 0.25), h * 0.35);
    const track = Math.min(available * 0.413, r * 1.98);
    const camera = createOrbitCamera(cx, cy, track, r * 0.32, r / 191);
    const layout = `${w}/${h}/${cx}/${r}`;
    if (layout !== lastLayout) {
      bg.width = Math.ceil(w); bg.height = Math.ceil(h);
      const ink = bg.getContext("2d");
      if (ink) backdrop(ink, w, h, cx, cy, r);
      lastLayout = layout;
    }
    c.drawImage(bg, 0, 0, w, h);
    const cards = concept2OrbitSteps.map((_, i) => {
      const angle = (phase - i) * TAU / n;
      return { i, pose: camera.panel(angle) };
    }).sort((a, b) => a.pose.depth - b.pose.depth);

    const ring = (front: boolean) => {
      const start = front ? -Math.PI / 2 : Math.PI / 2;
      for (const [offset, color, width] of [[-3, "#23628c", 1], [0, "#62ccff", 1.7], [4, "#235278", 1]] as const) {
        c.strokeStyle = color; c.lineWidth = width;
        c.globalAlpha = front ? 0.8 : 0.32;
        c.beginPath();
        for (let j = 0; j <= 80; j++) {
          const point = camera.rail(start + j * Math.PI / 80, offset * r / 230);
          if (j === 0) c.moveTo(...point); else c.lineTo(...point);
        }
        c.stroke();
      }
      c.globalAlpha = 1;
    };
    ring(false);
    for (const { i, pose } of cards) if (pose.depth < 0) drawOrbitPanel(c, i, pose);

    const yaw = 88 - progress * 286, tilt = 18;
    projection.translate([cx, cy]).scale(r).rotate([yaw, -tilt]);
    const ocean = c.createRadialGradient(cx - r * 0.38, cy - r * 0.62, 0, cx, cy, r);
    ocean.addColorStop(0, "#123657"); ocean.addColorStop(0.58, "#07182f");
    ocean.addColorStop(0.91, "#081c35"); ocean.addColorStop(1, "#194969");
    c.fillStyle = ocean;
    c.shadowColor = "#1c96e9"; c.shadowBlur = Math.min(20, r * 0.075);
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); c.shadowBlur = 0;

    const cosY = Math.cos(yaw * RAD), sinY = Math.sin(yaw * RAD);
    const cosT = Math.cos(tilt * RAD), sinT = Math.sin(tilt * RAD);
    const net = new Path2D(), stars = new Path2D();
    for (let i = 0; i < mesh.length; i++) {
      const [x, y, z] = mesh[i], rz = z * cosY - x * sinY;
      const px = cx + r * (x * cosY + z * sinY), py = cy - r * (y * cosT - rz * sinT);
      xyz[3*i] = px; xyz[3*i+1] = py; xyz[3*i+2] = y * sinT + rz * cosT;
      if (xyz[3*i+2] > 0) {
        const size = Math.max(0.65, r * (i % 7 === 0 ? 0.007 : 0.0038));
        stars.moveTo(px + size, py); stars.arc(px, py, size, 0, TAU);
      }
    }
    for (const [a, b] of edges) {
      if (xyz[3*a+2] <= 0 || xyz[3*b+2] <= 0) continue;
      net.moveTo(xyz[3*a], xyz[3*a+1]); net.lineTo(xyz[3*b], xyz[3*b+1]);
    }
    c.lineWidth = Math.max(0.6, r / 300); c.strokeStyle = "rgba(102,177,242,.23)"; c.stroke(net);
    c.fillStyle = "rgba(170,220,255,.62)"; c.fill(stars);
    c.save();
    c.beginPath(); geo(land);
    const continents = c.createLinearGradient(cx, cy-r, cx+r*0.4, cy+r);
    continents.addColorStop(0, "#257eaa"); continents.addColorStop(0.5, "#123d66"); continents.addColorStop(1, "#071d3b");
    c.fillStyle = continents; c.fill();
    c.strokeStyle = "#75dafb"; c.lineWidth = Math.max(0.85, r / 185); c.stroke();
    c.clip();
    c.strokeStyle = "rgba(124,211,255,.58)"; c.lineWidth = Math.max(0.7, r / 265); c.stroke(net);
    c.fillStyle = "#c8f6ff"; c.fill(stars);
    c.restore();
    // Night-side rolloff and atmospheric limb shade the projected geometry,
    // not the labels: the foreground displays stay sharp and self-lit.
    const night = c.createLinearGradient(cx-r*0.55, cy-r*0.7, cx+r*0.4, cy+r);
    night.addColorStop(0, "transparent"); night.addColorStop(0.58, "rgba(0,7,25,.15)");
    night.addColorStop(1, "rgba(0,3,14,.62)");
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fillStyle = night; c.fill();
    const limb = c.createRadialGradient(cx, cy, r * 0.84, cx, cy, r);
    limb.addColorStop(0, "transparent"); limb.addColorStop(0.76, "rgba(46,156,255,.07)");
    limb.addColorStop(1, "rgba(109,208,255,.32)");
    c.fillStyle = limb; c.fill();
    c.strokeStyle = "#45bcdf"; c.lineWidth = Math.max(0.7, r / 240);
    for (const [i, route] of routes.entries()) {
      c.beginPath(); geo(route.line); c.stroke();
      const p = route.at((progress * 2.4 + i * 0.23) % 1);
      const [x, y, z] = spherePoint(...p);
      if (y * sinT + (z * cosY - x * sinY) * cosT <= 0) continue;
      const xy = projection(p);
      if (xy) {
        c.fillStyle = "#c9fdff"; c.beginPath(); c.arc(xy[0], xy[1], Math.max(1.3, r / 83), 0, TAU); c.fill();
      }
    }
    c.beginPath(); c.arc(cx, cy, r, 0, TAU);
    c.strokeStyle = "#71caf2"; c.lineWidth = Math.max(1, r / 165); c.stroke();
    ring(true);
    for (const { i, pose } of cards) if (pose.depth >= 0) drawOrbitPanel(c, i, pose);
  };
}
