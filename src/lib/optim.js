// Loss surfaces and optimizers for the optimizer pieces (optimizer-race, optimizer-lab).
// Pure maths, no drawing. scripts/render-adam-video.py repeats the same formulas in Python.

// A surface: f(x, y), its gradient, where the minimum is, the box we draw, and contour levels.
//   valley(k): a long narrow bowl, k times steeper across (y) than along (x). k = 1 is a round bowl.
//   banana(): Rosenbrock's function, the minimum (1, 1) at the end of a long curved valley.
export function valley(k = 100) {
  return {
    name: 'valley', k,
    f: (x, y) => x * x / k + y * y,
    grad: (x, y) => [2 * x / k, 2 * y],
    min: [0, 0],
    box: [-10, 10, -5, 5],          // xmin, xmax, ymin, ymax
    start: [-9, 3.4],
    done: 1e-3,                     // a run counts as arrived once the loss is below this
    // Plain gradient descent gets the best fixed learning rate there is for this bowl: 2/(λmax + λmin),
    // where λ = 2 and 2/k are the curvatures across and along. Above 1 it blows up.
    gd: k / (k + 1),
    adam: 0.5,
  };
}
export function banana() {
  return {
    name: 'banana',
    f: (x, y) => (1 - x) ** 2 + 100 * (y - x * x) ** 2,
    grad: (x, y) => [-2 * (1 - x) - 400 * x * (y - x * x), 200 * (y - x * x)],
    min: [1, 1],
    box: [-1.5, 1.5, -0.5, 2],
    start: [-1.2, 1],
    done: 1e-3,
    gd: 0.002,                      // at 0.003 it no longer settles
    adam: 0.1,
  };
}
export const surface = (name = 'valley', k) => name === 'banana' ? banana() : valley(k === undefined ? 100 : +k);

// contour levels: evenly spaced in log(loss), from near the minimum to the highest corner of the box
export function levels(s, n = 11) {
  const [x0, x1, y0, y1] = s.box;
  const top = Math.max(s.f(x0, y0), s.f(x1, y0), s.f(x0, y1), s.f(x1, y1)), low = s.name === 'banana' ? 0.05 : 0.02;
  return Array.from({ length: n }, (_, i) => low * (top / low) ** (i / n));
}

// Plain gradient descent: step against the gradient, scaled by the learning rate.
export function gd({ lr }) {
  return (p, g) => [p[0] - lr * g[0], p[1] - lr * g[1]];
}

// Adam (Kingma and Ba, 2015, Algorithm 1), one coordinate at a time:
//   m = β1·m + (1−β1)·g          running average of the gradient (momentum)
//   v = β2·v + (1−β2)·g²         running average of the squared gradient
//   m̂ = m/(1−β1^t), v̂ = v/(1−β2^t)   bias correction, because m and v start at 0
//   θ = θ − α·m̂/(√v̂ + ε)
export function adam({ lr, b1 = 0.9, b2 = 0.999, eps = 1e-8 }) {
  const m = [0, 0], v = [0, 0]; let t = 0;
  return (p, g) => {
    t++;
    return p.map((x, i) => {
      m[i] = b1 * m[i] + (1 - b1) * g[i];
      v[i] = b2 * v[i] + (1 - b2) * g[i] * g[i];
      const mh = m[i] / (1 - b1 ** t), vh = v[i] / (1 - b2 ** t);
      return x - lr * mh / (Math.sqrt(vh) + eps);
    });
  };
}

// Run an optimizer from a start point. Returns the path, the loss at each point,
// and the step at which the loss first fell below the surface's "done" level (or null).
export function run(surface, step, start = surface.start, steps = 200) {
  const path = [start], loss = [surface.f(...start)];
  let p = start, arrived = loss[0] < surface.done ? 0 : null;
  for (let t = 1; t <= steps; t++) {
    p = step(p, surface.grad(...p));
    const l = surface.f(...p);
    if (!Number.isFinite(l) || Math.abs(p[0]) > 1e6 || Math.abs(p[1]) > 1e6) break;   // blew up
    path.push(p); loss.push(l);
    if (arrived === null && l < surface.done) arrived = t;
  }
  return { path, loss, arrived, blewUp: path.length <= steps };
}

// Contour lines by marching squares: for each level, a list of [x1, y1, x2, y2] segments in surface coordinates.
export function contours(surface, nx = 140, ny = 100) {
  const [x0, x1, y0, y1] = surface.box, dx = (x1 - x0) / nx, dy = (y1 - y0) / ny;
  const z = [];
  for (let j = 0; j <= ny; j++) { const row = []; for (let i = 0; i <= nx; i++) row.push(surface.f(x0 + i * dx, y0 + j * dy)); z.push(row); }
  return levels(surface).map(L => {
    const segs = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      // corners: a (i,j) b (i+1,j) c (i+1,j+1) d (i,j+1)
      const a = z[j][i], b = z[j][i + 1], c = z[j + 1][i + 1], d = z[j + 1][i];
      const X = i * dx + x0, Y = j * dy + y0, pts = [];
      const cut = (za, zb, xa, ya, xb, yb) => { const t = (L - za) / (zb - za); pts.push([xa + t * (xb - xa), ya + t * (yb - ya)]); };
      if ((a < L) !== (b < L)) cut(a, b, X, Y, X + dx, Y);
      if ((b < L) !== (c < L)) cut(b, c, X + dx, Y, X + dx, Y + dy);
      if ((c < L) !== (d < L)) cut(c, d, X + dx, Y + dy, X, Y + dy);
      if ((d < L) !== (a < L)) cut(d, a, X, Y + dy, X, Y);
      if (pts.length >= 2) segs.push([...pts[0], ...pts[1]]);
      if (pts.length === 4) segs.push([...pts[2], ...pts[3]]);
    }
    return { level: L, segs };
  });
}
