import { concept2OrbitSteps } from "./concept2-content";
import type { OrbitPanelPose } from "./orbit-camera";

type Ink = CanvasRenderingContext2D;
type PanelId = (typeof concept2OrbitSteps)[number]["id"];
const labels: Record<PanelId, string> = {
  website: "WEBSITE", crm: "CRM", automation: "AUTOMATION", ai: "AI", dashboard: "DASHBOARD", video: "VIDEO",
};

function surface(c: Ink, pose: OrbitPanelPose, normal: number) {
  const point = (x: number, y: number) => pose.project(x, y, normal);
  return {
    c, point,
    move: (x: number, y: number) => c.moveTo(...point(x, y)),
    to: (x: number, y: number) => c.lineTo(...point(x, y)),
    quad: (x: number, y: number, endX: number, endY: number) =>
      c.quadraticCurveTo(...point(x, y), ...point(endX, endY)),
  };
}

type Surface = ReturnType<typeof surface>;

function outline(p: Surface, x: number, y: number, w: number, h: number, r: number) {
  const ex = x + w, ey = y + h;
  p.c.beginPath(); p.move(x + r, y);
  p.to(ex-r, y); p.quad(ex, y, ex, y+r);
  p.to(ex, ey-r); p.quad(ex, ey, ex-r, ey);
  p.to(x+r, ey); p.quad(x, ey, x, ey-r);
  p.to(x, y+r); p.quad(x, y, x+r, y); p.c.closePath();
}

function box(p: Surface, x: number, y: number, w: number, h: number, r = 3) {
  outline(p, x, y, w, h, r); p.c.stroke();
}

function line(p: Surface, ...xy: number[]) {
  p.c.beginPath(); p.move(xy[0], xy[1]);
  for (let i = 2; i < xy.length; i += 2) p.to(xy[i], xy[i + 1]);
  p.c.stroke();
}

function dot(p: Surface, x: number, y: number, r: number) {
  p.c.beginPath(); p.move(x+r, y);
  for (let i = 1; i <= 16; i++) p.to(x+r*Math.cos(i*Math.PI/8), y+r*Math.sin(i*Math.PI/8));
  p.c.fill();
}

function diagram(c: Surface, id: PanelId) {
  if (id === "website") {
    box(c, -39, -5, 78, 47, 5);
    line(c, -38, 7, 38, 7);
    for (const x of [-32, -26, -20]) dot(c, x, 1, 1.4);
    box(c, -30, 14, 20, 19, 1);
    line(c, -2, 17, 26, 17); line(c, -2, 24, 18, 24); line(c, -2, 31, 23, 31);
  } else if (id === "crm") {
    box(c, -34, -9, 68, 57, 6);
    for (let i = 0; i < 3; i++) {
      const y = 1 + i * 16;
      dot(c, -22, y, 2.8);
      line(c, -27, y + 7, -25, y + 4, -19, y + 4, -17, y + 7);
      line(c, -10, y + 1, 22 - i * 2, y + 1);
    }
  } else if (id === "automation") {
    box(c, -39, 9, 20, 16); box(c, 17, -8, 24, 16); box(c, 17, 28, 24, 16);
    line(c, -18, 17, 0, 17, 0, 0, 16, 0); line(c, 0, 17, 0, 36, 16, 36);
    dot(c, 0, 17, 3);
  } else if (id === "ai") {
    const nodes = [[-32, 0], [-32, 32], [0, -6], [0, 16], [0, 40], [33, 17]];
    for (const i of [2, 3, 4]) {
      for (const j of [0, 1, 5]) line(c, ...nodes[i], ...nodes[j]);
    }
    for (const [x, y] of nodes) dot(c, x, y, 3.6);
  } else if (id === "dashboard") {
    line(c, -38, -7, -38, 40, 40, 40);
    line(c, -29, 28, -10, 12, 4, 17, 31, -3);
    for (const [x, y] of [[-29, 28], [-10, 12], [4, 17], [31, -3]]) dot(c, x, y, 3.4);
  } else if (id === "video") {
    box(c, -39, -7, 78, 47, 5);
    line(c, -7, 4, 12, 16, -7, 28, -7, 4);
    line(c, -28, 48, 28, 48);
    dot(c, -11, 48, 2.8);
  }
}

// Canvas only has affine text transforms. Project each glyph's baseline and
// local axes separately so near and far letters scale with their own depth.
function title(p: Surface, label: string) {
  const { c } = p;
  c.font = "650 20px system-ui, sans-serif"; c.textAlign = "left";
  const widths = Array.from(label, ch => c.measureText(ch).width);
  let x = -widths.reduce((sum, width) => sum + width, 0) / 2;
  for (let i = 0; i < label.length; i++) {
    const [ox, oy] = p.point(x, -23);
    const [xx, xy] = p.point(x + 1, -23), [yx, yy] = p.point(x, -22);
    c.save(); c.transform(xx-ox, xy-oy, yx-ox, yy-oy, ox, oy);
    c.fillText(label[i], 0, 0); c.restore(); x += widths[i];
  }
}

export function drawOrbitPanel(c: Ink, i: number, pose: OrbitPanelPose) {
  const { facing, scale } = pose;
  const front = facing > 0;
  const near = surface(c, pose, front ? 1.8 : -1.8);
  const far = surface(c, pose, front ? -1.8 : 1.8);
  c.save();
  c.lineJoin = c.lineCap = "round";
  c.lineWidth = Math.max(0.65, scale);
  outline(far, -95, -65, 190, 130, 6);
  c.fillStyle = "#0e2b40"; c.fill(); c.strokeStyle = "#4a8aaa"; c.stroke();

  // A thin chassis remains visible even when the display is edge-on.
  c.fillStyle = "#254963";
  for (const x of [-95, 95]) {
    c.beginPath(); far.move(x, -59); far.to(x, 59);
    near.to(x, 59); near.to(x, -59); c.closePath(); c.fill();
  }
  const glass = c.createLinearGradient(...near.point(-90,-64), ...near.point(86,67));
  glass.addColorStop(0, front ? "#28587d" : "#163345");
  glass.addColorStop(0.15, front ? "#102e4c" : "#0c2031");
  glass.addColorStop(0.62, "#041122"); glass.addColorStop(1, front ? "#163753" : "#0c2334");
  outline(near, -95, -65, 190, 130, 6);
  c.fillStyle = glass; c.shadowBlur = front ? 7 * scale : 0;
  c.shadowColor = "rgba(60,172,244,.28)"; c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = front ? "#7ac7ed" : "#315c75"; c.stroke();
  c.clip();
  c.strokeStyle = "#315572"; box(near, -92, -62, 184, 124, 4);
  if (front) {
    c.globalAlpha = Math.min(1, facing * 5);
    c.fillStyle = "#edf9ff"; title(near, labels[concept2OrbitSteps[i].id]);
    c.strokeStyle = c.fillStyle = "#a5ebff"; c.lineWidth = Math.max(0.6, scale * 2.2);
    diagram(near, concept2OrbitSteps[i].id);
  } else {
    // The monitors face outward. Rear hardware, not backwards typography.
    c.strokeStyle = "#244356";
    for (let row = -1; row <= 1; row++) line(near, -27, row * 5, 27, row * 5);
    c.fillStyle = "#398aa5";
    for (const x of [-85,85]) for (const y of [-55,55]) dot(near, x, y, 1.4);
  }
  c.restore();
}
