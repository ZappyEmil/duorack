// Strength, sideways sway and tipping. Runs the finished parts from build/stl through fem.mjs, one process per load case (about a minute).  node structure.mjs
// Calculation, not measurement. Limits: 3 MPa for a load that stays (PLA creeps), 10 MPa for a short push. Literature puts strength between layers near 30 MPa.
import { spawn } from 'child_process'; import { M as DIM } from './dims.mjs'; import { mesh, solve, force, top } from './fem.mjs';
const g = 9.81, { U, room: R, shelf: T0 } = DIM, near = (a, b, t) => Math.abs(a - b) < t, STL = process.env.STL || 'build/stl/';
const FEET = [[-94, 7], [94, 7], [-94, 183], [94, 183]], sum = (...F) => F[0].map((_, i) => F.reduce((s, f) => s + f[i], 0));
const rack = () => mesh(['Lower_frame', 'Upper_frame', 'Lid'].map(n => STL + n + '.stl'), [.83, 2.46, 2.4]), feet = (x, y, z) => z < .01 && FEET.some(([a, b]) => Math.hypot(x - a, y - b) < 6) ? 7 : 0;
const ledges = (M, z, kg) => [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([s, r]) => force(M, (x, y, q) => near(q, z, 1.25) && x * s > 84.5 && x * s < 89.6 && (r ? y > 178 && y < 185.5 : y > 2 && y < 12), [0, 0, -kg * g / 4]));
const PCS = M => [0, 1, 2].flatMap(i => ledges(M, R + i * U + T0, 1.32)), Z = R + 5 * U;
// An insert rests on the four ledges and leans on the front of the posts. Pulled forward, only the lips hold it.
const insert = (n, z0) => { const M = mesh([STL + n + '.stl'], [1, .82, 1.8]), sit = (x, y, z) => z < z0 + .01 && Math.abs(x) > 84.6 && Math.abs(x) < 90.4 && (y > 2.6 && y < 12 || y > 178) ? 5 : 0; return { M, push: (x, y, z) => sit(x, y, z) | (y > -.2 && y < 0 && Math.abs(x) > 90.6 && Math.abs(x) < 101.9 ? 2 : 0), pull: (x, y, z) => sit(x, y, z) | (z < z0 + 1.55 && y > 2.5 && y < 3.4 && Math.abs(x) > 83.8 ? 2 : 0) }; };
const s4 = R + 3 * U + T0 + .05, s5 = s4 + U, key = -80.5 + 2 * 20.6, jack = (M, f) => force(M, (x, y, z) => near(y, -.96, .5) && x > key - 1.9 && x < key + 16.8 && z > s5 + 8 && z < s5 + 32, [0, f, 0]), tray = (M, z, kg) => force(M, (x, y, q) => near(q, z + DIM.tray, .95) && Math.abs(x) < 76 && y > 3 && y < 101, [0, 0, -kg * g]);
const CASES = {
  sideways: ['20 N sideways at the top', 10, 0, () => { const M = rack(); return [M, feet, force(M, (x, y, z) => x < -101.9 && z > Z + 4 && z < Z + 14, [20, 0, 0])]; }],
  forward: ['20 N forward at the top', 10, 1, () => { const M = rack(); return [M, feet, force(M, (x, y, z) => y > 189.9 && z > Z + 4 && z < Z + 14, [0, -20, 0])]; }],
  weight: ['All equipment in place', 3, 2, () => { const M = rack(); return [M, feet, sum(...PCS(M), ...ledges(M, R + 3 * U + T0, .5), ...ledges(M, R + 4 * U + T0, .17), force(M, (x, y, z) => near(z, DIM.floor, 1.3) && y > 40 && y < 145 && Math.abs(x) < 72, [0, 0, -.7 * g]))]; }],
  lid: ['0.5 kg in the middle of the lid', 3, 2, () => { const M = rack(); return [M, feet, force(M, (x, y, z) => near(z, Z + DIM.tray, 1.3) && Math.abs(x) < 50 && Math.abs(y - 95) < 50, [0, 0, -g / 2])]; }],
  carry: ['Lifted by the sides with three PCs', 10, 2, () => { const M = rack(); return [M, (x, y, z) => z > Z + 3 && z < Z + 7 && Math.abs(x) > 100 && y > 60 && y < 130 ? 7 : 0, sum(...PCS(M))]; }],
  switch: ['Switch on its panel', 3, 2, () => { const q = insert('Switch_insert', s4); return [q.M, q.push, tray(q.M, s4, .45)]; }],
  blank: ['1 kg on the blank panel', 3, 2, () => { const q = insert('Blank_insert', 303.05); return [q.M, q.push, tray(q.M, 303.05, 1)]; }],
  push: ['20 N plug pushed into the middle keystone', 10, 1, () => { const q = insert('Pi_insert', s5); return [q.M, q.push, jack(q.M, 20)]; }],
  pull: ['15 N pull on the same keystone', 10, 1, () => { const q = insert('Pi_insert', s5); return [q.M, q.pull, jack(q.M, -15)]; }],
};
const one = process.argv[2]; if (one) {
  const [name, limit, ax, make] = CASES[one], [M, fix, F] = make(), r = solve(M, fix, F, { tol: 1e-4 }); let d = 0; for (let i = 0; i < M.n; i++) d = Math.max(d, Math.abs(r.u[3 * i + ax])); const s = top(M, r.st);
  console.log(name.padEnd(44), d.toFixed(2).padStart(6), 'mm', s.p999.toFixed(1).padStart(6), 'MPa', ('peak ' + s.max.toFixed(1)).padStart(10), ' limit', limit, r.res > 1e-4 ? 'NOT SOLVED' : s.p999 > limit ? 'TOO HIGH' : 'ok');
} else {
  await Promise.all(Object.keys(CASES).map(c => new Promise(r => spawn(process.execPath, [import.meta.filename, c], { stdio: 'inherit' }).on('exit', k => { if (k) process.exitCode = 1; r(); }))));
  // Weights: PC from the data sheet, the rest assumed. The rack tips about the front feet when pulled, about the rear feet when pushed.
  const L = [[1.32, 95, 88], [1.32, 95, 132], [1.32, 95, 176], [.7, 92, 18], [.45, 52, 215], [.12, 45, 258], [.44, 98, 150]], edge = FEET[0][1] - 3;
  for (const n of [0, 1, 2, 3]) { const q = L.map((v, i) => i < 3 && i >= 3 - n ? [v[0], v[1] - 120] : v), S = q.reduce((a, v) => a + v[0], 0), y = q.reduce((a, v) => a + v[0] * v[1], 0) / S; console.log(`${n} PCs pulled 120 mm out: tips at ${(S * g * (y - edge) / (Z + 16)).toFixed(1)} N forward at the top, ${(S * g * (DIM.D - edge - y) / 268).toFixed(1)} N back at the Pi panel`); }
}
