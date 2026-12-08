type Point = [number, number];

export type OrbitPanelPose = {
  project: (u: number, v: number, normal?: number) => Point;
  depth: number;
  facing: number;
  scale: number;
};

// World axes: x right, y down, z toward the viewer. Both the rail and its
// displays pass through this pinhole camera. In particular, the place where a
// panel turns edge-on depends on the eye position, not just the orbit angle.
export function createOrbitCamera(cx: number, cy: number, radius: number, drop: number, unit: number) {
  const pitch = 13 * Math.PI / 180;
  const cp = Math.cos(pitch), sp = Math.sin(pitch), eye = radius * 5.2;
  const project = (x: number, y: number, z: number): Point => {
    const k = eye / (eye + y * sp - z * cp);
    return [cx + x * k, cy + (y * cp + z * sp) * k];
  };
  return {
    rail(angle: number, offset = 0) {
      return project(radius * Math.sin(angle), drop + offset, radius * Math.cos(angle));
    },
    panel(angle: number): OrbitPanelPose {
      const s = Math.sin(angle), c = Math.cos(angle);
      const depth = radius * c * cp - drop * sp;
      const eyeDistance = Math.hypot(radius * s, -eye * sp - drop, eye * cp - radius * c);
      return {
        depth,
        facing: (eye * cp * c - radius) / eyeDistance,
        scale: unit * eye / (eye - depth),
        project: (u, v, normal = 0) => {
          const shell = radius + normal * unit;
          // Local right follows the rail tangent; local up is world up.
          return project(shell * s + u * unit * c, drop + v * unit, shell * c - u * unit * s);
        },
      };
    },
  };
}
