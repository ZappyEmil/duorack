// Lists downward faces above the bed, flatter than 41 degrees: the bridges the printer has to span.  node overhang.mjs
import fs from 'fs';
for (const f of fs.readdirSync('../print').filter(f => f.endsWith('.stl'))) {
  const b = fs.readFileSync('../print/' + f), n = b.readUInt32LE(80), T = [];
  for (let i = 0; i < n; i++) { const o = 84 + 50 * i + 12, q = [0, 1, 2].map(v => [0, 1, 2].map(k => b.readFloatLE(o + 12 * v + 4 * k))), u = q[1].map((v, k) => v - q[0][k]), v = q[2].map((c, k) => c - q[0][k]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m); if (l && m[2] / l < -.75 && Math.min(...q.map(a => a[2])) > .3) T.push([q, l / 2]); }
  const id = new Map(), par = [], find = i => par[i] === i ? i : par[i] = find(par[i]), key = p => { const k = p.map(v => v.toFixed(2)).join(); if (!id.has(k)) { id.set(k, par.length); par.push(par.length); } return id.get(k); };
  const E = T.map(([q, a]) => { const k = q.map(key); par[find(k[0])] = find(k[1]); par[find(k[1])] = find(k[2]); return k[0]; }), G = {};
  T.forEach(([q, a], i) => { const g = G[find(E[i])] ??= { a: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }; g.a += a; for (const p of q) p.forEach((v, k) => { g.lo[k] = Math.min(g.lo[k], v); g.hi[k] = Math.max(g.hi[k], v); }); });
  const L = Object.values(G).map(g => ({ s: Math.min(g.hi[0] - g.lo[0], g.hi[1] - g.lo[1]), t: Math.max(g.hi[0] - g.lo[0], g.hi[1] - g.lo[1]), z: g.lo[2], a: g.a })).filter(g => g.a > 3).sort((a, b) => b.t - a.t), seen = {};
  for (const g of L) { const k = `${g.t.toFixed(1)} x ${g.s.toFixed(1)}`; (seen[k] ??= { n: 0, z: g.z }).n++; }
  console.log(f.padEnd(32), Object.entries(seen).slice(0, 7).map(([k, v]) => `${k} (${v.n}, z ${v.z.toFixed(0)})`).join('; ') || 'none');
}
