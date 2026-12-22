// Hand-calculation estimates, not measurements. PLA walls printed solid: E = 2800 MPa (typical for printed PLA).
// Literature puts strength between layers near 30 MPa. This design allows 3 MPa for lasting load, 10 MPa for a short push.
import { M } from './dims.mjs';
const g = 9.81, E = 2800, p = (n, v, u, k = '') => console.log(n.padEnd(56), v.toFixed(2).padStart(8), u, k);
const m = { pc: 1.32, bricks: .7, sw: .45, pi: .12, plastic: .42 }, tot = 3 * m.pc + m.bricks + m.sw + m.pi + m.plastic;
p('Loaded weight (PC from data sheet, rest assumed)', tot, 'kg');
// U-shaped post, bending sideways: side wall, flange, return lip
const w = M.wall, [px, py] = M.post, parts = [[py * w, w / 2, py * w ** 3 / 12], [(px - 2 * w) * w, px / 2, w * (px - 2 * w) ** 3 / 12], [py * w, px - w / 2, py * w ** 3 / 12]];
const Ar = parts.reduce((s, q) => s + q[0], 0), c = parts.reduce((s, q) => s + q[0] * q[1], 0) / Ar, I = parts.reduce((s, q) => s + q[2] + q[0] * (q[1] - c) ** 2, 0), W = I / Math.max(c, px - c);
p('Post cross-section', Ar, 'mm2', `I = ${I.toFixed(0)} mm4`);
for (const [n, L] of [['lower', 89], ['upper', 133]]) { p(`20 N sideways at the top: ${n} frame moves`, 20 * L ** 3 / (4 * 12 * E * I), 'mm'); p(`  bending stress across layers`, 20 * L / 2 / 4 / W, 'MPa', 'limit 10'); }
const F = m.pc * g / 4, eff = 30; // the lip spreads the shelf moment over about 30 mm of height
p('Shelf corner load', F, 'N'); p('  stress in the 45 degree bracket root', F * 5 / (py * 7.6 ** 2 / 6), 'MPa', 'limit 3');
p('  bending in the post lip', F * 5 / 2 / (py * w * w / 6), 'MPa', 'limit 3'); p('  only two corners carry, x3 shock', 6 * F * 5 / 2 / (py * w * w / 6), 'MPa', 'limit 10');
const Fl = (tot - .06) * g * 2 / 4, At = M.peg[0] * M.peg[1] - M.peg[0] * 3.7;
p('Lifting by the lid, x2 shock: pull per peg', Fl, 'N'); p('  stress in the peg', Fl / At, 'MPa', 'limit 10'); p('  shear above the screw hole', Fl / (2 * M.peg[0] * 5), 'MPa', 'limit 10');
const base = [[m.pc, 95, 88], [m.pc, 95, 132], [m.pc, 95, 176], [m.bricks, 92, 18], [m.sw, 52, 215], [m.pi, 45, 258], [m.plastic, 95, 150]];
const tip = (n, out) => { const l = base.map((q, i) => i < 3 ? [q[0], q[1] - out[i], q[2]] : q), S = l.reduce((s, q) => s + q[0], 0), y = l.reduce((s, q) => s + q[0] * q[1], 0) / S; p(`Forward pull at the top before it tips, ${n}`, S * g * y / 302, 'N'); };
tip('all in', [0, 0, 0]); tip('top PC 120 mm out', [0, 0, 120]); tip('all PCs 120 mm out', [120, 120, 120]);
