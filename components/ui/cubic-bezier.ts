export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    let t = x;

    for (let i = 0; i < 24; i++) {
      const sampledX = sampleX(t);
      if (Math.abs(sampledX - x) < 1e-6) break;
      if (sampledX < x) low = t;
      else high = t;
      t = (low + high) / 2;
    }

    return sampleY(t);
  };
}
