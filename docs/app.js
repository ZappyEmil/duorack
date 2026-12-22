import * as T from './vendor/three.js';
import { PARTS } from './data.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s);
const TEXT = {
  'Lower frame': 'Room for the power bricks at the bottom, two PCs above. Prints standing, in one piece.',
  'Upper frame': 'Three units. The four corner posts are U-shaped, which keeps them stiff with little plastic.',
  'Lid': 'Locks the top of the frame and works as a shallow tray.',
  'Door': 'Covers the cable room and lets air in. Lifts off by hand.',
  'Switch insert': 'A shelf with a window for the eight ports of the switch.',
  'Pi insert': 'Four keystone jacks and a Raspberry Pi on four small posts.',
};
// Which group a body belongs to, and where that group goes when the rack comes apart (mm: x right, y back, z up).
const groupOf = n => { const m = n.match(/^REF (PC|Dark|Red|Ports) (\d)/); if (m) return 'PC ' + m[2]; const s = n.match(/^M4 (\d)/); if (s) return 'Screw ' + s[1]; if (/^REF Brick/.test(n)) return 'Bricks'; if (/^REF (Switch|Port )/.test(n)) return 'Switch insert'; if (/^REF/.test(n)) return 'Pi insert'; return n; };
const AWAY = { 'Lower frame': [0, 0, -60], Bricks: [0, -40, -60], 'Upper frame': [0, 0, 70], Lid: [0, 0, 190], Door: [0, -170, -60], 'PC 0': [0, -215, -60], 'PC 1': [0, -215, -10], 'PC 2': [0, -215, 60], 'Switch insert': [0, -215, 110], 'Pi insert': [0, -215, 160] };
for (let i = 1; i < 9; i++) { const s = i < 5 ? (i < 3 ? -1 : 1) : (i < 7 ? -1 : 1); AWAY['Screw ' + i] = [s * 55, 0, i < 5 ? 70 : 190]; }
const isGear = n => /^REF/.test(n);

let gltf; const load = () => gltf ??= new T.GLTFLoader().loadAsync('duorack.glb');

class View {
  constructor(host, scene, { shift = 0, dist = .78 } = {}) {
    Object.assign(this, { host, shift, on: true, state: {}, jobs: new Map() });
    const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: location.hash === '#shot' });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true;
    r.domElement.setAttribute('role', 'img'); r.domElement.setAttribute('aria-label', '3D model of the rack. Drag to turn it.');
    this.s = new T.Scene(); this.c = new T.PerspectiveCamera(30, 1, .05, 10);
    const pm = new T.PMREMGenerator(r), room = new T.RoomEnvironment(); this.s.environment = pm.fromScene(room, .04).texture; this.s.environmentIntensity = .75; room.dispose();
    const l = new T.DirectionalLight(0xffffff, 2.4); l.position.set(-.5, .95, .75); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 5; l.shadow.normalBias = .0015; const q = l.shadow.camera; q.left = q.bottom = -.5; q.right = q.top = .5; q.near = .1; q.far = 3; this.s.add(l);
    this.floor = new T.Mesh(new T.PlaneGeometry(6, 6), new T.ShadowMaterial({ opacity: .2 })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true; this.s.add(this.floor);
    this.root = scene.clone(true); this.s.add(this.root); this.parts = {}; this.meshes = [];
    this.root.traverse(m => {
      if (!m.isMesh) return; const name = m.name.replaceAll('_', ' '), g = groupOf(name), gear = isGear(name);
      m.material = new T.MeshStandardMaterial({ color: m.material.color.clone(), metalness: m.material.metalness, roughness: m.material.roughness }); m.castShadow = m.receiveShadow = true; m.userData = { name, g, gear };
      if (!/^M4/.test(name)) { const e = new T.LineSegments(new T.EdgesGeometry(m.geometry, 28), new T.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .22 })); e.raycast = () => {}; m.add(e); m.userData.edge = e; }
      (this.parts[g] ??= []).push(m); this.meshes.push(m);
    });
    for (const g in this.parts) this.state[g] = 0;
    const o = this.o = new T.OrbitControls(this.c, r.domElement); o.enableZoom = false; o.enablePan = false; o.enableDamping = !calm; o.maxPolarAngle = 1.62; o.target.set(0, .15, -.095); r.domElement.style.touchAction = 'pan-y';
    this.c.position.set(-.42, .33, .62).normalize().multiplyScalar(dist).add(o.target); o.addEventListener('change', () => this.ask());
    host.append(r.domElement); host.classList.add('live');
    new ResizeObserver(() => this.size()).observe(host); new IntersectionObserver(e => { this.on = e[0].isIntersecting; this.ask(); }, { rootMargin: '120px' }).observe(host);
    this.paint(false); this.size();
  }
  size() { const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.c.aspect = w / h; this.fit = Math.min(1, w / h / .95); const px = w > 960 ? this.shift * w : 0; px ? this.c.setViewOffset(w, h, -px, 0, w, h) : this.c.clearViewOffset(); this.lens(); }
  lens() { let e = 0; for (const g in this.state) if (this.parts[g][0].visible) e = Math.max(e, this.state[g] * (/^(PC|Lid|Pi|Switch)/.test(g) ? 1 : .6)); this.c.zoom = this.fit * (this.user || 1) / (1 + .85 * (this.wide ?? e)); this.c.updateProjectionMatrix(); this.ask(); }
  put(g, v) { this.state[g] = v; const a = AWAY[g]; for (const m of this.parts[g]) m.position.set(a[0] * v, a[1] * v, a[2] * v + (a[1] ? Math.min(v * 14, 1.7) : 0)); }
  ground() { let z = 1e9; for (const g in this.parts) if (this.parts[g].some(m => m.visible)) z = Math.min(z, (AWAY[g][2] < 0 ? AWAY[g][2] : 0) * this.state[g]); this.floor.position.y = (z === 1e9 ? 0 : z) / 1000 - .0005; }
  set(target, ms = 900) { const t0 = performance.now(); for (const g in target) { if (calm || !ms) { this.jobs.delete(g); this.put(g, target[g]); } else this.jobs.set(g, { a: this.state[g], b: target[g], t0, ms }); } this.lens(); }
  ask() { if (this.q || !this.on) return; this.q = true; requestAnimationFrame(t => this.draw(t)); }
  draw(t) { this.q = false; for (const [g, j] of this.jobs) { const k = Math.min(1, Math.max(0, (t - j.t0) / j.ms)), e = 1 - (1 - k) ** 4; this.put(g, j.a + (j.b - j.a) * e); if (k === 1) this.jobs.delete(g); } if (this.jobs.size) this.lens(); this.ground(); this.o.update(); this.r.render(this.s, this.c); }
  paint(swap) { const B = 0x24282d, W = 0xf1f1ee; for (const m of this.meshes) if (m.name.replaceAll('_', ' ') in TEXT) { const white = PARTS.find(p => p.name === m.userData.name).color === 'white'; m.material.color.set(white !== swap ? W : B); m.material.roughness = .62; m.userData.edge.material.color.set(white !== swap ? 0x000000 : 0xffffff); m.userData.edge.material.opacity = white !== swap ? .28 : .2; } this.ask(); }
  focus(g) { for (const m of this.meshes) { const f = !g || m.userData.g === g; m.material.transparent = !f; m.material.opacity = f ? 1 : .09; m.material.depthWrite = f; m.castShadow = f; m.material.needsUpdate = true; if (m.userData.edge) m.userData.edge.visible = f; } this.ask(); }
  gear(show) { for (const m of this.meshes) if (m.userData.gear) m.visible = show; this.lens(); }
  show(list) { for (const g in this.parts) for (const m of this.parts[g]) m.visible = list.includes(g); this.lens(); }
  pick(ev) { const b = this.r.domElement.getBoundingClientRect(), p = new T.Vector2((ev.clientX - b.x) / b.width * 2 - 1, 1 - (ev.clientY - b.y) / b.height * 2), rc = new T.Raycaster(); rc.setFromCamera(p, this.c); return rc.intersectObjects(this.meshes.filter(m => m.visible && m.material.opacity === 1), false)[0]?.object.userData; }
}

const price = $('#price'), grams = PARTS.reduce((s, p) => s + p.g, 0), cost = () => $('#sum').textContent = `= ${(grams * (+price.value || 0) / 1000).toFixed(0)} for the whole rack`; price.addEventListener('input', cost); cost();

const start = async () => {
  const { scene } = await load(), v = new View($('#stage'), scene, { shift: .17, dist: 1.1 }), all = Object.keys(v.parts), ex = $('#explode'); $('#dock').hidden = false;
  // The rack comes together once when the page opens.
  if (location.hash !== '#shot') { v.set(Object.fromEntries(all.map(g => [g, .55])), 0); v.set(Object.fromEntries(all.map(g => [g, 0])), 1700); }
  let chosen = null, pulled = false, swapped = false;
  const apart = ms => { const e = ex.value / 100; v.set(Object.fromEntries(all.map(g => [g, g === 'PC 1' && pulled ? Math.max(e, .3) : e])), ms); };
  ex.addEventListener('input', () => { ex.setAttribute('aria-valuetext', ex.value + ' %'); apart(0); });
  const choose = n => { chosen = chosen === n ? null : n; v.focus(chosen); for (const b of $('#parts').children) b.setAttribute('aria-pressed', b.textContent === chosen); const c = $('#card'); c.hidden = !chosen; v.shift = chosen ? .05 : .17; v.size(); if (chosen) { const p = PARTS.find(p => p.name === chosen); $('#cName').textContent = chosen; $('#cText').textContent = TEXT[chosen]; $('#cNums').textContent = `${p.g.toFixed(1)} g, ${p.time}`; } };
  for (const p of PARTS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; b.setAttribute('aria-pressed', 'false'); b.onclick = () => choose(p.name); $('#parts').append(b); }
  $('#cClose').onclick = () => choose(chosen);
  const flip = b => { const x = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', x); return x; };
  $('#gear').onclick = e => v.gear(flip(e.currentTarget)); $('#pull').onclick = e => { pulled = flip(e.currentTarget); if (pulled && $('#gear').getAttribute('aria-pressed') !== 'true') $('#gear').click(); apart(800); };
  $('#swap').onclick = () => { swapped = !swapped; v.paint(swapped); view2?.paint(swapped); };
  let spin; $('#turn').onclick = () => { cancelAnimationFrame(spin); const o = v.o, d = v.c.position.clone().sub(o.target), a0 = Math.atan2(d.x, d.z), R = Math.hypot(d.x, d.z), t0 = performance.now(); const f = t => { const k = calm ? 1 : Math.min(1, Math.max(0, (t - t0) / 1000)), a = a0 + Math.PI * (1 - (1 - k) ** 3); v.c.position.x = o.target.x + R * Math.sin(a); v.c.position.z = o.target.z + R * Math.cos(a); v.ask(); if (k < 1) spin = requestAnimationFrame(f); }; f(t0); };
  const zoom = k => { v.user = Math.min(3.2, Math.max(.7, (v.user || 1) * k)); v.lens(); }; $('#near').onclick = () => zoom(1.25); $('#far').onclick = () => zoom(.8);
  let down; const el = v.r.domElement; el.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]); el.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const u = v.pick(e); if (u && u.g in TEXT) { if (u.g !== chosen) choose(u.g); } else if (chosen) choose(chosen); });
  if (location.hash === '#shot') window.view = v;
};

let view2; const STEPS = [['Lower frame', 'Bricks'], ['Upper frame', 'Screw 1', 'Screw 2', 'Screw 3', 'Screw 4'], ['Lid', 'Screw 5', 'Screw 6', 'Screw 7', 'Screw 8'], ['PC 0', 'PC 1', 'PC 2'], ['Switch insert', 'Pi insert'], ['Door']];
const steps = async () => {
  const { scene } = await load(), v = view2 = new View($('#stage2'), scene, { dist: .98 }), B = [...document.querySelectorAll('#steps button')]; v.wide = .2;
  const go = i => { B.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); v.show(STEPS.slice(0, i + 1).flat()); for (const g of STEPS.slice(0, i).flat()) { v.jobs.delete(g); v.put(g, 0); } for (const g of STEPS[i]) v.put(g, g === 'Lower frame' ? 0 : 1); v.set(Object.fromEntries(STEPS[i].map(g => [g, 0])), 1300); };
  B.forEach((b, i) => b.onclick = () => go(i)); go(0); if (location.hash === '#shot') window.go = go;
};
const fail = e => console.error('3D view is not available, showing the picture instead.', e);
start().catch(fail);
new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); steps().catch(fail); } }, { rootMargin: '400px' }).observe($('#stage2'));
