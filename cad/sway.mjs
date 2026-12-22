// Sideways sway of every stack the planner offers, 20 N at the top. Needs build/v2/stl and build/stl.  node sway.mjs   (two minutes)
import fs from 'fs'; import { spawn } from 'child_process'; import { M as D } from './dims.mjs'; import { mesh, solve, force, top } from './fem.mjs';
const { U, room: R } = D, rings = n => n === 3 ? [2, 1] : n ? [n] : [], CASES = ['lower', 'base'].flatMap(b => [0, 1, 2, 3].map(n => [b, n])), T = 'build/v2/sway';
const lift = (from, to, dz) => { const b = Buffer.from(fs.readFileSync(from)), n = b.readUInt32LE(80); for (let i = 0; i < n; i++) for (let v = 0; v < 3; v++) { const o = 84 + 50 * i + 12 + 12 * v + 8; b.writeFloatLE(b.readFloatLE(o) + dz, o); } fs.writeFileSync(to, b); return to; };
if (process.argv[2]) {
  const [b, n] = CASES[+process.argv[2]], V = 'build/v2/stl/', id = `${T}/${b}${n}-`; let z = R + (b === 'lower' ? 2 * U : 0); const files = [lift(b === 'lower' ? 'build/stl/Lower_frame.stl' : V + 'Base.stl', id + '0.stl', 0)];
  for (const r of rings(n)) { files.push(lift(`${V}Frame_${r}U.stl`, id + files.length + '.stl', z)); z += r * U; } files.push(lift(V + 'Frame_3U.stl', id + 'top.stl', z)); z += 3 * U; files.push(lift(V + 'Lid.stl', id + 'lid.stl', z));
  const M = mesh(files, [.83, 2.46, 2.4]), r = solve(M, (x, y, q) => q < .01 && [-94, 94].some(a => [7, 183].some(c => Math.hypot(x - a, y - c) < 6)) ? 7 : 0, force(M, (x, y, q) => x < -101.9 && q > z + 4 && q < z + 14, [20, 0, 0]), { tol: 1e-4 });
  let d = 0; for (let i = 0; i < M.n; i++) d = Math.max(d, r.u[3 * i]); console.log(JSON.stringify({ bottom: b, extra: n, mm: +d.toFixed(2), mpa: +top(M, r.st).p999.toFixed(1), solved: r.res <= 1e-4 }));
} else { fs.mkdirSync(T, { recursive: true }); const q = CASES.map((_, i) => i); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await new Promise(r => spawn(process.execPath, [import.meta.filename, q.shift()], { stdio: 'inherit' }).on('exit', r)); })); }
