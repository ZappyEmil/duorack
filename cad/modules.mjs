// DuoRack V2, prototype: the rack split into small stackable modules. Same joint, same slots and same panels as version 1.
//   node modules.mjs                    every module once, each at its own origin  -> build/modules.json
//   node modules.mjs stack=B,1,3,L [slots=patch,ssd,box,pc] [out=name]   a stack with screws, to look for overlaps -> build/<name>.json
// Stack letters: B base with cable room, V the lower frame of version 1, 1 2 3 frames of that many units, L lid.
import { M } from './dims.mjs';
import { builder, frame, lid, door, insert, keystone, honeycomb, ring, screw, sides, YP, FY, BLACK, WHITE } from './rack.mjs';
const A = Object.fromEntries(process.argv.slice(2).map(a => a.split('='))), { U, room: R, shelf: T0, tray } = M;
const K8 = Array.from({ length: 8 }, (_, i) => -79.55 + i * 20.6), SSD = [-38, 38];

export const panels = {
  // Eight keystones in one unit
  patch: (q, b, z) => { insert(q, b, z, 60, BLACK, [], honeycomb([-74, 74, 34, 56], 21.66, 4)); K8.forEach(x => keystone(q, b, x, z)); },
  // Two 2.5 inch drives, plugs to the back, M3x4 from below. Hole pattern: 61.72 apart, 14 and 90.6 mm from the plug end
  ssd: (q, b, z) => { const t = insert(q, b, z, 112, BLACK, honeycomb([-70, 70, z + 9, z + 36], 14.4, 3.2), honeycomb([-74, 74, 22, 92], 33.2, 4.5));
    for (const c of SSD) for (const s of sides) for (const y of [109 - 14, 109 - 90.6]) { q.poly(b, 'join', 'XY', t - tray, [ring(c + s * 30.86, y, 5, 16)], tray); q.poly(b, 'cut', 'XY', t - tray - 1, [ring(c + s * 30.86, y, 1.75, 12)], tray + 2); } },
  // Closed box for screws and small parts, with a finger notch on top
  box: (q, b, z) => { const t = insert(q, b, z, 100, BLACK, [], []), h = 30, w = M.skin; for (const s of sides) q.box(b, 'join', s * 82, s * (82 - w), -.1, 100, t - .1, t + h); q.box(b, 'join', -82, 82, 100 - w, 100, t - .1, t + h); q.poly(b, 'cut', 'XZ', FY - 1, [[[-24, z + 36], [24, z + 36], [34, z + 46], [-34, z + 46]]], 9); },
  blank: (q, b, z) => insert(q, b, z, 107, BLACK, [], honeycomb([-74, 74, 22, 100], 33.2, 4.5)),
};
const base = (q, b, z) => frame(q, b, z, R, 0, BLACK);
const dummy = { pc: (q, n, z) => q.raw('REF PC ' + n, 'new', -89.5, 2.4, z + T0 + .05, 179, 182.9, 34.5), ssd: (q, n, z) => SSD.forEach((c, i) => q.raw(`REF Drive ${n}${i}`, 'new', c - 34.93, 8.8, z + T0 + .1 + tray, 69.85, 100.2, 7)) };

if (import.meta.filename === (await import('fs')).realpathSync(process.argv[1])) {
  if (!A.stack) {
    const q = builder('build/modules'); base(q, 'Base', 0); for (const n of [1, 2, 3]) frame(q, `Frame ${n}U`, 0, 0, n, n === 2 ? BLACK : WHITE);
    lid(q, 0, BLACK); door(q, BLACK); for (const [k, n] of [['patch', 'Patch insert'], ['ssd', 'SSD insert'], ['box', 'Box insert'], ['blank', 'Blank insert']]) panels[k](q, n, 0); dummy.ssd(q, 0, 0); q.save();
  } else {
    const q = builder('build/' + (A.out || 'stack')); let z = 0; const slots = [], joints = [], P = (A.slots || '').split(',');
    A.stack.split(',').forEach((s, i) => { if (i) joints.push(z); const n = `${s} ${i}`; if (s === 'L') return lid(q, z, BLACK); const room = s === 'B' || s === 'V' ? R : 0, u = s === 'B' ? 0 : s === 'V' ? 2 : +s; frame(q, 'Frame ' + n, z, room, u, i & 1 ? WHITE : BLACK); if (room) door(q, BLACK); for (let k = 0; k < u; k++) slots.push(z + room + k * U); z += room + u * U; });
    slots.forEach((s, i) => { const k = P[i]; if (panels[k]) panels[k](q, `Insert ${k} ${i}`, s); dummy[k]?.(q, i, s); }); for (const j of joints) for (const s of sides) for (const y of YP) screw(q, y, j + 7, s); q.save(); console.log(slots.length, 'slots', z.toFixed(1), 'mm to the lid');
  }
}
