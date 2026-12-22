import { T, Rack, PRINTED } from '../rack3d.js';
import { PARTS, NAMES, STACKS, FILL } from './data.js';
const $ = s => document.querySelector(s), U = 44.45, ROOM = 1.5 * U, units = n => ({ Base: 0, 'Frame 1U': 1, 'Frame 2U': 2, 'Lower frame': 2, 'Upper frame': 3 })[n];
let n = 5, slots = ['pc', 'pc', 'pc', 'switch', 'pi'];
const hm = m => `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`, el = (t, p = {}, ...c) => { const e = Object.assign(document.createElement(t), p); e.append(...c); return e; };

// Height of every frame, slot and joint in the chosen stack
const plan = () => { let z = 0; const frames = [], at = [], joints = []; STACKS[n].frames.forEach((f, i) => { if (i) joints.push(z); frames.push([f, z]); const r = i ? 0 : ROOM; for (let k = 0; k < units(f); k++) at.push(z + r + k * U); z += r + units(f) * U; }); joints.push(z); return { frames, at, joints, top: z }; };
const facts = p => {
  const need = {}, add = k => need[k] = (need[k] || 0) + 1; p.frames.forEach(f => add(f[0])); add('Lid'); add('Door'); slots.forEach(s => FILL[s][1] && add(FILL[s][1]));
  const g = Object.entries(need).reduce((a, [k, c]) => a + c * PARTS[k][0], 0), min = Object.entries(need).reduce((a, [k, c]) => a + c * PARTS[k][1], 0);
  // Pull at the top until the rack turns about the front feet, first with everything in and then with one PC 120 mm out
  const load = [[.7, 92], [g / 1000, 95], ...slots.map(s => FILL[s].slice(2))], pull = out => (load.reduce((a, [m, y]) => a + m * (y - 4), 0) - (out ? 1.32 * 120 : 0)) / (p.top + 16);
  return { need, g, min, all: pull(false), one: slots.includes('pc') ? pull(true) : null };
};

function draw() {
  const p = plan(), f = facts(p); $('#what').textContent = STACKS[n].text;
  $('#slots').replaceChildren(...slots.map((s, i) => { const id = `slot${i}`, sel = el('select', { id, onchange: e => { slots[i] = e.target.value; draw(); $('#' + id).focus(); } }, ...Object.entries(FILL).map(([k, v]) => el('option', { value: k, textContent: v[0], disabled: k === 'pc' && i >= slots.length - 2, selected: k === s }))); sel.setAttribute('aria-label', `Slot ${i + 1}, counted from the bottom`); return el('li', {}, el('b', { textContent: i + 1 }), sel); }).reverse());
  const kg = v => v.toFixed(1) + ' kg', low = f.one !== null && f.one < 1;
  const rows = [['Size', `204 mm wide, 193 mm deep and ${Math.round(p.top + 17)} mm tall`], ['Filament', `${Math.round(f.g)} g`], ['Print time', hm(f.min)], ['Screws', `${p.joints.length * 4} M4×10`], ['Sway', `about ${STACKS[n].sway} mm when you push the top with 2 kg`], ['Tipping', f.all < .3 ? 'Too light to stand safely. Put something heavier in it.' : `about ${kg(f.all)} of pull at the top` + (f.one === null ? '' : f.one <= .1 ? '. It tips if you pull a PC halfway out, so hold it' : `, or ${kg(f.one)} with one PC halfway out` + (low ? '. Hold the rack when you pull one out' : ''))]];
  $('#facts').replaceChildren(...rows.map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))));
  $('#parts').replaceChildren(...Object.entries(f.need).map(([k, c]) => { const t = el('span', { textContent: (c > 1 ? c + ' × ' : '') + (NAMES[k] || k) }); if (PARTS[k][2]) t.append(el('mark', { textContent: 'new' })); return el('li', {}, t, el('span', { textContent: Math.round(c * PARTS[k][0]) + ' g' }), el('span', { textContent: hm(c * PARTS[k][1]) })); }));
  view?.(p);
}
$('#count').append(...Object.keys(STACKS).map(k => el('label', {}, el('input', { type: 'radio', name: 'count', value: k, checked: +k === n, onchange: () => { // new slots go in below the two at the top, and come out there too
  while (slots.length < k) { if (slots.filter(s => s === 'pc').length < 3) slots.unshift('pc'); else slots.splice(-2, 0, ['ssd', 'patch'].find(s => !slots.includes(s)) || 'box'); } while (slots.length > k) slots.splice(-3, 1); n = +k; draw(); } }), el('span', { textContent: k }))));
let view; draw();

// The 3D view takes the version 1 model and the new modules, and moves copies of them into place
const get = u => new T.GLTFLoader().loadAsync(u).then(g => g.scene), host = $('#view');
try {
  const [main, extra] = await Promise.all([get('../duorack.glb'), get('modules.glb')]), list = s => { const l = []; s.traverse(m => m.isMesh && l.push(m)); return l; }, first = list(main), home = first[0].parent;
  for (const m of list(extra)) { m.name = m.name.replaceAll('_', ' '); if (/^(Lid|Door|Frame 3U)$/.test(m.name)) continue; if (/^REF Drive/.test(m.name)) m.name = 'Drives'; home.add(m); }
  const key = first.find(m => /^REF[ _]Key[ _]0/.test(m.name)); for (let i = 0; i < 8; i++) { const c = key.clone(); c.name = 'Jacks'; c.position.x = i * 20.6 + .95; home.add(c); }
  Object.assign(PRINTED, { Base: 'black', 'Frame 1U': 'black', 'Frame 2U': 'black', 'Patch insert': 'black', 'SSD insert': 'black', 'Box insert': 'black', 'Blank insert': 'black' });
  const R = new Rack(host, main); R.print(1); R.paint(false); const box = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox; };
  // group, and the height it has in the model file
  const S = ROOM + 3 * U, P = ROOM + 4 * U, KIT = { pc: [['PC 0', ROOM]], switch: [['Switch', S], ['Switch insert', S]], pi: [['Pi', P], ['Keys', P], ['Small screws', P], ['Pi insert', P]], patch: [['Patch insert', 0], ['Jacks', P]], ssd: [['SSD insert', 0], ['Drives', 0]], box: [['Box insert', 0]], blank: [['Blank insert', 0]] };
  const FRAME = { 'Upper frame': ROOM + 2 * U }, low = ROOM + 2 * U + 7; R.parts.Joint = R.meshes.filter(m => /^M4/.test(m.userData.name) && Math.abs((box(m).min.z + box(m).max.z) / 2 - low) < 5);
  const pool = {}, copy = (g, i) => { if (!i) return R.parts[g]; return (pool[g] ??= [])[i] ??= R.parts[g].map(m => { const d = m.userData; m.userData = {}; const c = m.clone(); m.userData = d; c.userData = { x: d.x }; m.parent.add(c); return c; }); };
  for (const m of R.meshes) m.userData.x = m.position.x; const all = () => [...R.meshes, ...Object.values(pool).flat(2).filter(Boolean)];
  let used; const show = (g, from, to) => { const i = used[g] = (used[g] ?? -1) + 1; for (const m of copy(g, i)) { m.visible = true; m.position.set(m.userData.x || 0, 0, to - from); } };
  let a = -.55, target = -.55, h = null; const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const aim = () => R.look({ dir: [Math.sin(a), .3, Math.cos(a)], at: [0, 95, h / 2], r: Math.hypot(h, 280) / 2 + 12 });
  let goal; R.tick = () => { const dh = goal - h, da = target - a; if (Math.abs(dh) < .3 && Math.abs(da) < .002) { if (dh || da) { h = goal; a = target; R.busy = true; aim(); R.busy = false; } return; } const k = calm.matches ? 1 : .16; h += dh * k; a += da * k; R.busy = true; aim(); R.busy = false; requestAnimationFrame(() => R.ask()); };
  view = p => { used = {}; for (const m of all()) m.visible = false; for (const [f, z] of p.frames) show(f, FRAME[f] || 0, z); show('Lid', ROOM + 5 * U, p.top); for (const g of ['Door', 'Bricks', 'Feet']) show(g, 0, 0); for (const z of p.joints) show('Joint', low - 7, z); slots.forEach((s, i) => KIT[s].forEach(([g, z]) => show(g, z, p.at[i]))); goal = p.top + 17; h ??= goal; R.ground(-3); aim(); };
  let from = null; host.addEventListener('pointerdown', e => { from = [e.clientX, target]; host.setPointerCapture(e.pointerId); }); host.addEventListener('pointermove', e => { if (from) { target = from[1] - (e.clientX - from[0]) * .008; R.ask(); } }); for (const t of ['pointerup', 'pointercancel']) host.addEventListener(t, () => from = null);
  view(plan()); if (location.hash === '#shot') window.V = { R, set: (k, s, t) => { n = k; slots = s; a = target = t ?? a; h = null; draw(); } };
} catch (e) { console.error(e); host.append(el('img', { src: '../img/front.jpg', alt: '', className: 'fallback', style: 'width:100%;height:100%;object-fit:contain' })); }
