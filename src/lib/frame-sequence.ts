// Scroll-scrubbed video playback: each Higgsfield clip is exported as a JPEG
// frame sequence (public/concept2/<clip>/NNN.jpg) and drawn onto a canvas by
// scroll progress. Images decode off the main thread; drawing one frame per
// scroll update is far cheaper than seeking a <video> element.

export type FrameSequence = {
  /** Draw the frame for progress [0..1] with cover-fit. Safe to call before load completes. */
  draw: (progress: number) => void;
  /** Redraw the last frame (e.g. after a resize). */
  redraw: () => void;
  /** Preload every frame; resolves when the first frame is ready to draw. */
  start: () => Promise<void>;
  destroy: () => void;
};

export function createFrameSequence(
  canvas: HTMLCanvasElement,
  basePath: string,
  frameCount: number,
): FrameSequence {
  const ctx = canvas.getContext("2d");
  const frames: Array<HTMLImageElement | null> = new Array(frameCount).fill(null);
  let lastIndex = 0;
  let destroyed = false;

  function frameUrl(index: number) {
    return `${basePath}/${String(index + 1).padStart(3, "0")}.jpg`;
  }

  function loadFrame(index: number) {
    return new Promise<void>((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!destroyed) frames[index] = img;
        resolve();
      };
      img.onerror = () => resolve();
      img.src = frameUrl(index);
    });
  }

  function nearestLoaded(index: number) {
    if (frames[index]) return frames[index];
    for (let offset = 1; offset < frameCount; offset++) {
      const before = index - offset;
      const after = index + offset;
      if (before >= 0 && frames[before]) return frames[before];
      if (after < frameCount && frames[after]) return frames[after];
    }
    return null;
  }

  function drawIndex(index: number) {
    if (!ctx) return;
    const img = nearestLoaded(index);
    if (!img) return;

    const cw = canvas.width;
    const ch = canvas.height;
    if (cw === 0 || ch === 0) return;

    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
  }

  return {
    draw(progress: number) {
      const clamped = Math.min(1, Math.max(0, progress));
      lastIndex = Math.min(frameCount - 1, Math.round(clamped * (frameCount - 1)));
      drawIndex(lastIndex);
    },
    redraw() {
      drawIndex(lastIndex);
    },
    async start() {
      await loadFrame(0);
      drawIndex(lastIndex);

      // Two-pass load: every 4th frame first so coarse scrubbing works almost
      // immediately, then fill in the rest.
      const coarse: Promise<void>[] = [];
      for (let i = 1; i < frameCount; i += 4) coarse.push(loadFrame(i));
      await Promise.all(coarse);
      if (destroyed) return;
      drawIndex(lastIndex);

      const fine: Promise<void>[] = [];
      for (let i = 1; i < frameCount; i++) {
        if (!frames[i]) fine.push(loadFrame(i));
      }
      await Promise.all(fine);
      if (!destroyed) drawIndex(lastIndex);
    },
    destroy() {
      destroyed = true;
      frames.fill(null);
    },
  };
}

/** Size a fullscreen scrub canvas to its parent with a DPR cap, returning true when the size changed. */
export function fitCanvasToParent(canvas: HTMLCanvasElement, maxDpr = 1.5) {
  const parent = canvas.parentElement;
  if (!parent) return false;

  const rect = parent.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const width = Math.max(1, Math.floor(rect.width * dpr));
  const height = Math.max(1, Math.floor(rect.height * dpr));

  if (canvas.width === width && canvas.height === height) return false;
  canvas.width = width;
  canvas.height = height;
  return true;
}
