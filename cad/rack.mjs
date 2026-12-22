// DuoRack: parametric generator. All dimensions in mm. X = width, Y = depth (0 = front), Z = up.
// Writes a SolidCraft command list:  node rack.mjs [name=rack] [lift=mm] [out=mm] [liftswitch=mm] [tall=1] [plugs=1] [slots=1]
//   lift / out / liftswitch move equipment, to check the lift-over-the-lip motion. tall=1 uses PCs with rubber feet.
import fs from 'fs';
const A = Object.fromEntries(process.argv.slice(2).map(a => a.split('=')));
const NAME = A.name || 'rack', LIFT = +(A.lift || 0), OUT = +(A.out || 0), LIFTSW = +(A.liftswitch || 0), TALL = +(A.tall || 0);

import { M } from "./dims.mjs";
if (TALL) M.pc[2] = 37;
const { U, D, X, wall: W, skin: SK, room: R1, shelf: T0 } = M, [PX, PS] = M.post, PB = M.block, XI = X - PX, YP = [PB / 2, D - PB / 2], FY = -.1 - M.front;
const BLACK = '#35393f', WHITE = '#ffffff', r3 = v => +v.toFixed(3);

// ---------- 2D helpers ----------
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
const tidy = p => p.filter((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > .06; });
// keep the part of convex polygon p where l*x + m*y >= c
const half = (p, l, m, c) => { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], da = l * a[0] + m * a[1] - c, db = l * b[0] + m * b[1] - c; if (da >= 0) o.push(a); if (da >= 0 !== db >= 0) { const f = da / (da - db); o.push([a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]); } }); return o; };
const clip = (p, [a, b, c, d]) => half(half(half(half(p, 1, 0, a), -1, 0, -b), 0, 1, c), 0, -1, -d);
const inset = (p, w) => { if (p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) < 0) p = [...p].reverse(); let q = p; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; q = half(q, n[0], n[1], n[0] * a[0] + n[1] * a[1] + w); }); return tidy(q); };
const ring = (x, y, r, n = 28) => Array.from({ length: n }, (_, i) => [x + r * Math.cos(i * 2 * Math.PI / n), y + r * Math.sin(i * 2 * Math.PI / n)]);
const chamfered = (x0, x1, z0, z1, f = 4) => [[x0 + f, z0], [x1 - f, z0], [x1, z0 + f], [x1, z1 - f], [x1 - f, z1], [x0 + f, z1], [x0, z1 - f], [x0, z0 + f]];
// regular honeycomb inside a rectangle; pitch = distance between cell centres, rib = material between cells
const honeycomb = (r, pitch, rib) => { const cx = (r[0] + r[1]) / 2, cy = (r[2] + r[3]) / 2, R = (pitch - rib) / Math.sqrt(3), o = []; for (let i = -20; i < 21; i++) for (let j = -20; j < 21; j++) { const x = cx + i * pitch * Math.sqrt(3) / 2, y = cy + (j + (i & 1) / 2) * pitch; const p = tidy(clip(ring(x, y, R, 6), r)); if (p.length > 2 && area(p) > .3 * 2.598 * R * R) o.push(p); } return o; };
// honeycomb for walls that print standing: one row per U, 51 degree sides, every roof closes to an 11 mm bridge
const wallComb = (y0, y1, z0, z1, rib = 5) => { const F = 12, run = 18, hh = U / 2, o = []; for (let i = -4; i < 5; i++) for (let k = -1; k < 8; k++) { const y = D / 2 + i * (F + run), z = z1 + rib / 2 - hh - k * U + (i & 1) * hh; let p = clip(inset([[y - F / 2, z - hh], [y + F / 2, z - hh], [y + F / 2 + run, z], [y + F / 2, z + hh], [y - F / 2, z + hh], [y - F / 2 - run, z]], rib / 2), [y0, y1, z0, z1]); if (p.length < 3) continue; const top = Math.max(...p.map(q => q[1])), ys = p.map(q => q[0]), c = (Math.min(...ys) + Math.max(...ys)) / 2; p = tidy(half(half(p, -1, -1, -(c + 5.5 + top)), 1, -1, c - 5.5 - top)); if (p.length > 2 && area(p) > 90) o.push(p); } return o; };

// ---------- command builder ----------
function builder(file) {
  const cmds = [], c = (command, params) => cmds.push({ command, params }); let n = 0;
  const op = (b, o) => o === 'new' ? { operation: o, body_name: b } : { operation: o, targets: [b] };
  return {
    cmds,
    raw: (b, o, x, y, z, l, w, h) => c('solid.box', { length: r3(l), width: r3(w), height: r3(h), corner: [r3(x), r3(y), r3(z)], name: 'b' + ++n, ...op(b, o) }),
    box(b, o, x0, x1, y0, y1, z0, z1) { this.raw(b, o, Math.min(x0, x1), y0, z0, Math.abs(x1 - x0), y1 - y0, z1 - z0); },
    poly(b, o, plane, offset, ps, d) { ps = ps.filter(p => p.length > 2 && area(p) > 2); if (!ps.length) return; const s = 's' + ++n; c('sketch.create', { plane, offset: r3(offset), name: s }); for (const p of ps) c('sketch.line', { points: p.map(a => [r3(a[0]), r3(plane === 'XZ' ? -a[1] : a[1])]), closed: true }); c('sketch.finish', {}); c('solid.extrude', { sketch: s, distance: r3(d), name: 'e' + ++n, ...op(b, o) }); },
    look: (b, color, metallic = 0, roughness = .55) => c('appearance.assign', { bodies: [].concat(b), color, opacity: 1, pbr: { metallic, roughness, dielectric_ior: 1.5 } }),
    save: () => fs.writeFileSync(`${file}.json`, JSON.stringify({ commands: cmds })),
  };
}
const sides = [-1, 1];
const sideHole = (q, b, y, z, s, r, depth) => q.poly(b, 'cut', 'YZ', s < 0 ? -X - 1 : X - depth, [ring(y, z, r, 16)], depth + 1);
const pegX = s => [s * (X - 2.05 - M.gap), s * (X - 2.05 - M.gap - M.peg[0])];
const pockets = (q, b, z) => { for (const s of sides) for (const y of YP) { const [a, c] = pegX(s), k = M.gap, h = M.peg[1] / 2; q.box(b, 'cut', a + s * k, c - s * k, y - h - k, y + h + k, z - 1, z + M.peg[2] + .6); q.box(b, 'cut', a + s * (k + .5), c - s * (k + .5), y - h - .5 - k, y + h + .5 + k, z - 1, z + .6); sideHole(q, b, y, z + 7, s, M.m4free / 2, PX - .3); } };
const edges = (q, b, z0, z1) => { const f = 2; for (const s of sides) for (const [y, d] of [[0, 1], [D, -1]]) q.poly(b, 'cut', 'XY', z0 - 1, [[[s * (X + 1), y - d], [s * (X - f - 1), y - d], [s * (X + 1), y + d * (f + 1)]]], z1 - z0 + 2); };

// Rear wall against sideways sway: three cable openings behind the power bricks (a mains plug of 28 x 20 passes), and an arch behind the two top slots.
// The arch rises at 45 degrees from both posts, so it needs no support and leaves the middle open for cables. Without these the rack is a box with no back,
// and a light push moves the top 9 mm.
const back = (q, b, z0, z1, arch) => {
  const w = XI + .5, up = z0 + w, low = arch ? [[w, z0], [0, up], [-w, z0]] : [[w, z0], [-w, z0]];
  const cells = arch ? [-1, 1].flatMap(s => wallComb(D / 2 - XI + 2, D / 2 + XI - 2, z0, z1 - 5).map(p => half(half(p.map(([y, z]) => [y - D / 2, z]), s, 1, up + 7.1), s, 0, 2))).filter(p => p.length > 2 && area(tidy(p)) > 60).map(tidy) : [-57, 0, 57].map(c => port(c, 48, z0 + 11.6, z0 + 35));
  q.poly(b, 'join', 'XZ', D - SK, [[...low, [-w, z1], [w, z1]]], SK); q.poly(b, 'cut', 'XZ', D - SK - 1, cells, SK + 2);
};

// One frame, printed standing on its floor. room = cable room below the shelves, n = number of U.
const frame = (q, b, z0, room, n, color) => {
  const H = room + n * U, zt = z0 + H, my = (y, p) => y ? p.map(([a, c]) => [a, D - c]) : p;
  q.box(b, 'new', -X, X, 0, D, z0, z0 + (room ? M.floor : M.ring));
  q.poly(b, 'cut', 'XY', z0 - 1, room ? honeycomb([-87.5, 87.5, 9, D - 9], 39.1, 5) : [[[-84, 10], [84, 10], [X - 5, 23], [X - 5, D - 23], [84, D - 10], [-84, D - 10], [-X + 5, D - 23], [-X + 5, 23]]], 5);
  for (const s of sides) {
    q.box(b, 'join', s * X, s * (X - SK), 0, D, z0, zt);
    q.poly(b, 'cut', 'YZ', s < 0 ? -X - 1 : X - SK - 1, wallComb(PS + 2, D - PS - 2, z0 + 6, zt - 5), SK + 2);
    for (const y of [0, 1]) {
      q.poly(b, 'join', 'XY', z0, [my(y, [[X, 0], [XI, 0], [XI, PS], [XI + W, PS], [XI + W, W], [X - W, W], [X - W, PS], [X, PS]].map(([a, c]) => [s * a, c]))], H);
      q.poly(b, 'join', 'YZ', s < 0 ? -X : XI, [[[0, zt], [0, zt - PB - 4], [PB, zt - 4], [PB, zt]].map(([a, c]) => [y ? D - a : a, c])], PX); // solid under the peg, 45 degree underside
      if (!room) q.box(b, 'join', s * X, s * XI, y ? D - PB : 0, y ? D : PB, z0, z0 + 17.5);
    }
    // ledges: front ones with a lip, rear ones with a stop
    for (const t of [...(room ? [z0 + 34] : []), ...Array.from({ length: n }, (_, i) => z0 + room + i * U + T0)]) for (const y of [0, D - PS]) {
      const r = M.ledge;
      if (t - z0 < 9) q.box(b, 'join', s * (XI + .5), s * (XI - r), y, y + PS, z0, t);
      else q.poly(b, 'join', 'XZ', y, [[[XI + .5, t - 1.6 - r - .5], [XI + .5, t], [XI - r, t], [XI - r, t - 1.6]].map(([u, v]) => [s * u, v])], PS);
      q.box(b, 'join', s * (XI + .1), s * (XI - r), y ? D - 2.2 : 0, y ? D : 2, t - .01, t + M.lip);
    }
  }
  if (room || n > 2) back(q, b, room ? z0 : zt - 97, room ? z0 + room - 4 : zt, !room);
  if (!room) pockets(q, b, z0);
  edges(q, b, z0, zt);
  for (const s of sides) for (const y of YP) { const [a, c] = pegX(s), h = M.peg[2]; q.poly(b, 'join', 'XZ', y - M.peg[1] / 2, [[[a, zt - 1], [a, zt + h - 1.2], [a - s * 1.2, zt + h], [c + s * 1.2, zt + h], [c, zt + h - 1.2], [c, zt - 1]]], M.peg[1]); sideHole(q, b, y, zt + 7, s, M.m4tap / 2, 11); }
  q.look(b, color);
};
// Lid: a shallow tray. The rim slopes down from the four screw blocks.
const lid = (q, z, color) => {
  const b = 'Lid', h = 16.6, rim = 6; q.box(b, 'new', -X, X, 0, D, z, z + M.tray);
  q.poly(b, 'cut', 'XY', z - 1, honeycomb([-87.5, 87.5, 9, D - 9], 28.3, 4), 5);
  for (const y of [D / 3, D * 2 / 3]) q.box(b, 'join', -X + .5, X - .5, y - SK / 2, y + SK / 2, z, z + rim); // level with the rim, so things on the lid rest on all of it
  for (const s of sides) { for (const y of [0, D - PB]) q.box(b, 'join', s * X, s * XI, y, y + PB, z, z + h); q.poly(b, 'join', 'YZ', s < 0 ? -X : X - SK, [[[PB - 1, z], [PB - 1, z + h], [PB, z + h], [PB + h - rim, z + rim], [D - PB - h + rim, z + rim], [D - PB, z + h], [D - PB + 1, z + h], [D - PB + 1, z]]], SK); }
  for (const y of [0, D - SK]) q.poly(b, 'join', 'XZ', y, [[[-XI - 1, z], [-XI - 1, z + h], [-XI, z + h], [-XI + h - rim, z + rim], [XI - h + rim, z + rim], [XI, z + h], [XI + 1, z + h], [XI + 1, z]]], SK);
  pockets(q, b, z); edges(q, b, z, z + h); q.look(b, color);
};
// 1U insert: front, tray and two runners to the rear ledges. The notch drops over the front lip.
// Without the ribs along the runners and behind the tray, a 1.8 mm tray sags and creeps under a switch.
const insert = (q, b, z, depth, color, front, floor, back = M.rib[2], top = 4.5) => {
  const t = z + T0 + .05, x = 89.5; q.poly(b, 'new', 'XZ', FY, [chamfered(-X, X, t, t + U - M.panelGap, 1.5)], M.front); q.poly(b, 'cut', 'XZ', FY - 1, front, M.front + 2);
  q.box(b, 'join', -x, x, -.12, depth, t, t + M.tray);
  for (const s of sides) { q.box(b, 'join', s * x, s * (x - 10), depth - 1, D - 2.8, t, t + M.tray); q.box(b, 'cut', s * (x + 1), s * (XI - M.ledge - .8), -.1, 2.6, t - 1, t + 3); }
  q.poly(b, 'cut', 'XY', t - 1, floor, 4);
  for (const s of sides) q.box(b, 'join', s * 83.66, s * (83.66 - M.rib[0]), -.12, D - 2.8, t + .1, t + M.tray + M.rib[1]);
  q.box(b, 'join', -83.5, 83.5, depth - 2.1, depth, t + .1, t + M.tray + back);
  // corner gussets and a rib along the top keep the panel straight when you push in or pull out a plug. Top at 42.3: clear of the frame above, also when lifted
  for (const s of sides) q.poly(b, 'join', 'YZ', s < 0 ? -83.66 : 83.66 - M.rib[0], [[[-.12, t + .1], [30, t + .1], [30, t + M.tray + M.rib[1]], [6, z + 42.3], [-.12, z + 42.3]]], M.rib[0]);
  if (top) q.poly(b, 'join', 'YZ', -83, [[[-.12, z + 42.3 - top - .12], [top, z + 42.3], [-.12, z + 42.3]]], 166); q.look(b, color); return t + M.tray;
};
// Port opening with 45 degree shoulders: closed on every side, and the top is only a 4 mm bridge
const port = (cx, w, z0, z1, d = 2.6) => { const h = w / 2, r = h - 2; return [[cx - h + d, z0 - d], [cx + h - d, z0 - d], [cx + h, z0], [cx + h, z1], [cx + 2, z1 + r], [cx - 2, z1 + r], [cx - h, z1], [cx - h, z0]]; };
const switchPorts = z => [...Array.from({ length: 8 }, (_, k) => port(-55.3 + k * 15.8, 14.1, z + 11.6, z + 25.4)), ring(-71, z + 14.7, 2.2, 6)];
const PIX = 25; // left edge of the Raspberry Pi board
const piPorts = z => [[10.2, 16.9], [29.1, 15.6], [47, 15.6]].map(([c, w]) => port(PIX + c, w, z + 11.4, z + 28.4, 1.8));
const KX = [0, 1, 2, 3, 4].map(i => -80.5 + i * 20.6);
const keystone = (q, b, x, z) => { q.poly(b, 'cut', 'XZ', FY - 1, [[[x, z + 12], [x + M.key[0], z + 12], [x + M.key[0], z + 12 + M.key[1]], [x, z + 12 + M.key[1]]]], M.front + 2); q.box(b, 'cut', x - 1.9, x + M.key[0] + 1.9, FY + M.keyPanel, .5, z + 8.5, z + 34.8); };
const network = (q, zs, zp, color) => {
  let b = 'Switch insert', t = zs + T0 + .05 + M.tray;
  insert(q, b, zs, 104.1, color, switchPorts(zs), honeycomb([-74, 74, 7, 100], 33.2, 4.5), M.rib[2], 0); // no top rib: the switch goes in from above
  // the rear rib is also the stop, below the power plug of the switch
  for (const s of sides) { q.box(b, 'join', s * 79.5, s * 82.6, 30, 55, t - .1, t + 5); }
  const zw = t + .05 + LIFT; q.raw('REF Switch', 'new', -79, .4, zw, ...M.sw); q.look('REF Switch', '#5b6168', .3);
  for (let k = 0; k < 8; k++) { const x = -55.3 + k * 15.8; q.raw('REF Port ' + k, 'new', x - 6.45, -.05, zw + 8, 12.9, .44, 10); q.look('REF Port ' + k, '#0c0d0f'); q.raw('REF Led ' + k, 'new', x - 6.4, -.05, zw + 18.1, 3, .44, 2); q.look('REF Led ' + k, '#3fd07a'); }
  b = 'Pi insert'; const z = zp; t = insert(q, b, z, 92, color, piPorts(z), [...honeycomb([-74, 22, 27, 88], 21.66, 3.5), chamfered(PIX + 9.5, PIX + 46.5, 30, 76, 8)], 2.4); // low rear rib: room for the SD card
  for (const x of KX) keystone(q, b, x, z);
  for (const x of [PIX + 3.5, PIX + 52.5]) for (const y of [24.3, 82.3]) { q.poly(b, 'join', 'XY', t - .1, [ring(x, y, 3.4, 16)], z + 10 - t + .05); q.poly(b, 'cut', 'XY', t - 4, [ring(x, y, 1.05, 10)], 10); }
  q.raw('REF Pi', 'new', PIX, .8, z + 10, 56, 85, 1.4); q.look('REF Pi', '#2f8a50'); q.raw('REF Cooler', 'new', PIX + 5.5, 20, z + 11.5, 42.5, 63.5, 13.7); q.look('REF Cooler', '#c9ced4', .6);
  // Raspberry Pi 5 drawing: Ethernet 10.2, USB 29.1 and 47 mm from the USB-C edge, all 3 mm outside the board
  [[10.2, 15.9, 13.5], [29.1, 14.6, 15.6], [47, 14.6, 15.6]].forEach(([c, w, h], k) => { q.raw('REF Usb ' + k, 'new', PIX + c - w / 2, -2.2, z + 11.5, w, 18, h); q.look('REF Usb ' + k, '#c3c8ce', .7, .3); q.raw('REF Hole ' + k, 'new', PIX + c - w / 2 + 1.6, -2.6, z + 13.2, w - 3.2, .35, h - 3.6); q.look('REF Hole ' + k, k ? '#2b66c4' : '#0c0d0f'); });
  KX.forEach((x, k) => { q.raw('REF Key ' + k, 'new', x + .4, FY - .6, z + 12.6, 14.1, 30, 18); q.look('REF Key ' + k, '#f4f4f2'); });
  if (!A.plugs) return; // room for plugs and their boots, straight out from every connector
  const plug = (n, ...a) => { q.raw('REF Plug ' + n, 'new', ...a); q.look('REF Plug ' + n, '#e0a020'); };
  for (let k = 0; k < 8; k++) plug('s' + k, -55.3 + k * 15.8 - 6.2, -45, zw + 7, 12.4, 44.5, 12); plug('dc', -67, 101.6, zw + 8.6, 10, 40, 10);
  plug('usbc', PIX - 30.5, 69, z + 11, 30, 12, 8); [10.2, 29.1, 47].forEach((c, k) => plug('p' + k, PIX + c - 6.8, -45, z + 13, 13.6, 42, 12)); KX.forEach((x, k) => { plug('kf' + k, x + 1, -45, z + 13.5, 12.9, 41.5, 14); plug('kb' + k, x + 1, 27.6, z + 13.5, 12.9, 38, 14); });
};
const door = (q, color) => { const b = 'Door', t = 34.05; q.poly(b, 'new', 'XZ', FY, [chamfered(-X, X, .4, R1 + 2, 1.5)], M.front); q.poly(b, 'cut', 'XZ', FY - 1, honeycomb([-86, 86, 8.5, R1 - 5.7], 17.9, 3.4), M.front + 2); for (const s of sides) { q.box(b, 'join', s * 89.5, s * 77, -.12, 16, t, t + 2.4); q.box(b, 'cut', s * 90.5, s * (XI - M.ledge - .8), -.1, 2.6, t - 1, t + 3); } q.look(b, color); };
// Lenovo M900 (full red stripe) and M910q (short stripe): positions read from product photos, outer size from the data sheet
const TINY = { M900: { red: [102, 107, 0, 34.5], power: 16.6, usb: [43.5, 86], jack: [58, 71] }, M910q: { red: [100.5, 107.5, 0, 21], power: 15.4, usb: [68, 85], jack: [40, 53] } };
const pc = (q, i, z) => {
  const y = 2.9 - (i === 1 || LIFT ? OUT : 0), a = z + T0 + .05 + LIFT, x = v => v - 89.5, m = TINY[i === 2 ? 'M900' : 'M910q'], n = 'REF PC ' + i, dark = 'REF Dark ' + i, red = 'REF Red ' + i;
  q.raw(n, 'new', -89.5, y, a, M.pc[0], M.pc[1] - .5, M.pc[2]); q.look(n, '#2b2e32', .2); if (TALL) return;
  const cells = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 17; c++) { const u = x(110.4 + c * 4 + (r & 1) * 2), v = a + 3.2 + r * 4; if (u < 87.5) cells.push(ring(u, v, 1.45, 6)); }
  q.box(dark, 'new', x(4), x(177), y - .15, y - .05, a + 1.6, a + 33); q.look(dark, '#060708');
  const face = 'REF Face ' + i, mesh = 'REF Mesh ' + i, jacks = [...m.jack.map(u => ring(x(u), a + 11, 2.6, 14)), ...m.usb.map(u => [[x(u) - 6.7, a + 8.4], [x(u) + 6.7, a + 8.4], [x(u) + 6.7, a + 13.6], [x(u) - 6.7, a + 13.6]])];
  q.box(face, 'new', x(0), x(m.red[0]), y - .5, y - .16, a, a + 34.5); q.poly(face, 'cut', 'XZ', y - 1, jacks, 1.5); q.look(face, '#2b2e32', .2);
  q.box(mesh, 'new', x(m.red[1]), x(179), y - .5, y - .16, a, a + 34.5); q.poly(mesh, 'cut', 'XZ', y - 1, cells, 1.5); if (m.red[3] < 34) q.box(mesh, 'join', x(m.red[0]), x(m.red[1]) + .1, y - .5, y - .16, a + m.red[3], a + 34.5); q.look(mesh, '#3a3e44', .2);
  q.box(red, 'new', x(m.red[0]), x(m.red[1]), y - .5, y - .16, a + m.red[2], a + m.red[3]); q.look(red, '#e0322d');
  const b = 'REF Button ' + i; q.poly(b, 'new', 'XZ', y - 1, [ring(x(m.power), a + 11, 6.3, 24)], .5); q.look(b, '#15171a', .5, .3);
};
let nScrew = 0;
const screw = (q, y, z, s) => { const b = 'M4 ' + ++nScrew; q.poly(b, 'new', 'YZ', s < 0 ? -X - 2.4 : X, [ring(y, z, 3.8, 16)], 2.4); q.poly(b, 'join', 'YZ', s < 0 ? -X - .1 : X - 9.9, [ring(y, z, 1.7, 12)], 10); q.look(b, '#a9b0b8', .8, .3); };

export const assembly = () => {
  const q = builder(NAME), z = R1 + 2 * U, T = z + 3 * U;
  frame(q, 'Lower frame', 0, R1, 2, BLACK); frame(q, 'Upper frame', z, 0, 3, WHITE); lid(q, T, BLACK); door(q, BLACK);
  if (A.slots) for (let i = 0; i < 5; i++) insert(q, 'Blank ' + i, R1 + i * U + LIFTSW, 107, BLACK, [], honeycomb([-74, 74, 22, 100], 33.2, 4.5)); // the blank insert in all five slots
  else { network(q, z + U + LIFTSW, z + 2 * U, BLACK); pc(q, 0, R1); pc(q, 1, R1 + U); pc(q, 2, z); }
  for (const k of [z, T]) for (const s of sides) for (const y of YP) screw(q, y, k + 7, s);
  [-50, 0, 50].forEach((x, i) => { q.raw('REF Brick ' + i, 'new', x - 22, 40, M.floor + .1, 44, 105, 28.5); q.look('REF Brick ' + i, '#17181a'); });
  q.save();
};
// Test coupon: the real joint and one real keystone opening, cut out of the parts above
const keep = (q, b, [x0, x1, y0, y1, z0, z1]) => { const g = 400; q.box(b, 'cut', -g, x0, -g, g, -g, g); q.box(b, 'cut', x1, g, -g, g, -g, g); q.box(b, 'cut', -g, g, -g, y0, -g, g); q.box(b, 'cut', -g, g, y1, g, -g, g); q.box(b, 'cut', -g, g, -g, g, -g, z0); q.box(b, 'cut', -g, g, -g, g, z1, g); };
export const coupon = () => {
  const q = builder('coupon'), z = R1 + 2 * U, zp = z + 2 * U;
  frame(q, 'Test peg', 0, R1, 2, BLACK); keep(q, 'Test peg', [-X - 1, -80, -1, 24, z - 10, z + 20]);
  frame(q, 'Test pocket', z, 0, 3, WHITE); keep(q, 'Test pocket', [-X - 1, -80, -1, 24, z - 1, z + 24]);
  const b = 'Test keystone', t = insert(q, b, zp, 92, BLACK, [], []); keystone(q, b, KX[0], zp); keep(q, b, [-X - 1, -57, -5, 28, zp, zp + U]);
  q.poly(b, 'join', 'XY', t - .1, [ring(-68, 18, 3.4, 16)], 4.8); q.poly(b, 'cut', 'XY', zp, [ring(-68, 18, 1.05, 10)], 12);
  const e = 'Blank insert'; insert(q, e, 300, 107, BLACK, [], honeycomb([-74, 74, 22, 100], 33.2, 4.5)); q.save(); // starting point for your own 1U insert
};
export { builder, frame, lid, door, insert, keystone, honeycomb, wallComb, chamfered, port, ring, network, pc, screw, sides, YP, FY, BLACK, WHITE };
if (import.meta.filename === fs.realpathSync(process.argv[1])) { assembly(); if (NAME === 'rack') coupon(); }
