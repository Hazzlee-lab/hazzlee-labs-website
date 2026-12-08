import { strict as assert } from "node:assert";
import test from "node:test";
import { createOrbitCamera } from "../src/lib/orbit-camera.ts";

const camera = createOrbitCamera(720, 340, 475, 76, 1.4);
const area = (pose) => {
  const points = [[-95,-65], [95,-65], [95,65], [-95,65]].map(([u,v]) => pose.project(u,v));
  return points.reduce((sum, [x,y], i) => {
    const [nx,ny] = points[(i+1) % points.length];
    return sum + x*ny - y*nx;
  }, 0) / 2;
};

test("the rail passes through each panel and its tangent follows the panel face", () => {
  for (let i=0; i<72; i++) {
    const a = i * Math.PI / 36, pose = camera.panel(a);
    assert.deepEqual(pose.project(0,0), camera.rail(a));
    const [x0,y0] = camera.rail(a - 0.0001), [x1,y1] = camera.rail(a + 0.0001);
    const [x2,y2] = pose.project(-1,0), [x3,y3] = pose.project(1,0);
    const cos = ((x1-x0)*(x3-x2) + (y1-y0)*(y3-y2)) /
      (Math.hypot(x1-x0,y1-y0) * Math.hypot(x3-x2,y3-y2));
    assert.ok(cos > 0.99999);
    assert.equal(Math.sign(area(pose)), Math.sign(pose.facing));
  }
});

test("side displays turn edge-on; the rear recedes and turns its back", () => {
  const front = camera.panel(0), rear = camera.panel(Math.PI);
  assert.ok(front.scale > rear.scale && front.depth > rear.depth);
  assert.ok(front.facing > 0 && rear.facing < 0);
  let lo = 0, hi = Math.PI / 2;
  for (let i=0; i<40; i++) {
    const mid = (lo+hi)/2;
    if (camera.panel(mid).facing > 0) lo = mid; else hi = mid;
  }
  assert.ok(Math.abs(area(camera.panel(lo)) / area(front)) < 1e-8);
});
