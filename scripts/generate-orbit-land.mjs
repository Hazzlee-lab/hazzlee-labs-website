// Build-time only. Natural Earth 1:110m land is public domain:
// https://www.naturalearthdata.com/about/terms-of-use/
// The browser uses the checked-in coordinates; it never contacts a map API.
import { writeFile } from "node:fs/promises";

const response = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json");
if (!response.ok) throw new Error(`Coastlines: HTTP ${response.status}`);
const { arcs, transform, objects } = await response.json();
const lines = arcs.map(arc => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => {
    x += dx; y += dy;
    return [x, y].map((n, i) => Math.round((n * transform.scale[i] + transform.translate[i]) * 10) / 10);
  });
});
const polygons = objects.land.geometries.flatMap(g => g.type === "Polygon" ? [g.arcs] : g.arcs);
const coordinates = polygons.map(rings => rings.map(parts => {
  const ring = parts.flatMap((id, i) => {
    const line = id < 0 ? [...lines[~id]].reverse() : lines[id];
    return i ? line.slice(1) : line;
  });
  return ring.filter(([x, y], i) => i === 0 || i === ring.length - 1 || x !== ring[i-1][0] || y !== ring[i-1][1]);
}));
await writeFile(new URL("../src/lib/orbit-land.json", import.meta.url), JSON.stringify(coordinates) + "\n");
