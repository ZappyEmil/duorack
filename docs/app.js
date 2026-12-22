import { Rack, load, T } from './rack3d.js';
import { STEPS, AWAY, REST, along } from './steps.js';
import { PARTS } from './data.js';

const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), part = (s, a, b) => clamp((s - a) / (b - a)), ease = k => k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, mix = (a, b, k) => a + (b - a) * k;
const TEXT = {
  'Lower frame': 'Room for the power bricks at the bottom, two PCs above. The wall behind the bricks keeps the rack from swaying.', 'Upper frame': 'Three units. The four corner posts are U-shaped, and the arch at the back keeps the rack from swaying.', Lid: 'Locks the top of the frame. Fine for light things, up to half a kilo.',
  Door: 'Covers the cable room and lets air in. Lifts off by hand.', 'Switch insert': 'A closed one-unit panel with eight port openings and a tray for the switch.', 'Pi insert': 'Five keystone openings and a Raspberry Pi on four small posts, behind one panel.',
};
$('#steps').innerHTML = STEPS.map((s, i) => `<li data-beat="${i}"><div class="wrap"><div><b aria-hidden="true">${i + 1}</b><h3>${s.title}</h3><p>${s.text}</p></div></div></li>`).join('');
for (const li of $('#steps').children) li.classList.add('beat');
const PAGES = ['Cover', 'Do and don’t', 'Parts and tools', 'Steps 1 and 2', 'Steps 3 and 4', 'Step 5', 'Step 6', 'Step 7', 'Step 8', 'Steps 9 and 10', 'Cables', 'Back cover'], strip = $('#pages');
strip.innerHTML = PAGES.map((t, i) => `<a href="manual/duorack-manual.pdf#page=${i + 1}"><img src="manual/page-${String(i + 1).padStart(2, '0')}.webp" width="1072" height="1516" loading="lazy" alt="Manual, page ${i + 1}: ${t}"></a>`).join('');
const flip = d => strip.scrollBy({ left: d * (strip.children[1].offsetLeft - strip.children[0].offsetLeft), behavior: calm ? 'auto' : 'smooth' }); $('#prev').onclick = () => flip(-1); $('#next').onclick = () => flip(1);
// Count the pages in view and stop the buttons at both ends
const count = () => { const v = strip.getBoundingClientRect(), seen = [...strip.children].flatMap((a, i) => { const b = a.getBoundingClientRect(); return b.left >= v.left - 4 && b.right <= v.right + 4 ? [i + 1] : []; }), ends = [strip.scrollLeft < 4, strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 4], btn = [$('#prev'), $('#next')], text = seen.length > 1 ? `Pages ${seen[0]} to ${seen.at(-1)} of ${PAGES.length}` : seen.length ? `Page ${seen[0]} of ${PAGES.length}` : '';
  btn.forEach((b, i) => { if (ends[i] && document.activeElement === b) btn[1 - i].focus({ preventScroll: true }); b.disabled = ends[i]; }); if ($('#where').textContent !== text) $('#where').textContent = text; };
let wait; strip.addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(count, 120); }, { passive: true }); new ResizeObserver(count).observe(strip);
const price = $('#price'), grams = PARTS.reduce((s, p) => s + p.g, 0), cost = () => $('#sum').textContent = `= ${(grams * (+price.value || 0) / 1000).toFixed(0)} for the whole rack`; price.addEventListener('input', cost); cost();

const HERO = { dir: [-.5, .27, .84], at: [0, 95, 150], r: 208 }, PLAY = { dir: [-.55, .3, .8], at: [0, 80, 150], r: 226 };
const CAM = STEPS.map(s => ({ ...s.cam, r: s.cam.r * 1.08 })); // a little air around the drawing
const blend = (a, b, k) => ({ dir: a.dir.map((v, i) => mix(v, b.dir[i], k)), at: a.at.map((v, i) => mix(v, b.at[i], k)), r: mix(a.r, b.r, k) });

const start = async () => {
  const R = new Rack($('#stage'), await load('duorack.glb'), { keep: location.hash === '#shot' }), all = Object.keys(R.parts), story = $('#story'), beats = [...document.querySelectorAll('[data-beat]')], canvas = R.r.domElement;
  canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', '3D model of the rack'); $('#stage').classList.add('live'); $('#dock').hidden = false;
  let intro = calm || scrollY > 40 ? 1 : 0, t0 = 0, playing = false, last = '';
  const orbit = new T.OrbitControls(R.c, canvas); Object.assign(orbit, { enabled: false, enableZoom: false, enablePan: false, enableDamping: !calm, maxPolarAngle: 1.62 }); canvas.style.touchAction = 'pan-y'; orbit.addEventListener('change', () => R.ask());

  // ---- free play ----
  let chosen = null, spin = 0; const apart = {}, goal = {}, jobs = new Map(); for (const g of all) apart[g] = goal[g] = 0;
  const settle = (ms = 900) => { const e = $('#explode').value / 100, now = performance.now(); for (const g of all) { goal[g] = g === 'PC 1' && $('#pull').ariaPressed === 'true' ? Math.max(e, .45) : e; if (calm || !ms) { jobs.delete(g); apart[g] = goal[g]; } else jobs.set(g, [apart[g], now, ms]); } R.ask(); };
  const place = t => { for (const [g, [a, s, ms]] of jobs) { const k = clamp((t - s) / ms); apart[g] = mix(a, goal[g], 1 - (1 - k) ** 4); if (k === 1) jobs.delete(g); } let low = 0; for (const g of all) { const a = AWAY[g], v = apart[g]; R.put(g, a.map((c, i) => c * v + (i === 2 && a[1] ? Math.min(v * 14, 1.7) : 0))); low = Math.min(low, a[2] * v); } R.ground(low - 3); return Math.max(...all.map(g => apart[g])); };
  const pressed = (b, v) => b.setAttribute('aria-pressed', v), toggle = b => { const v = b.getAttribute('aria-pressed') !== 'true'; pressed(b, v); return v; };
  const choose = n => { chosen = chosen === n ? null : n; R.focus(chosen); for (const b of $('#parts').children) pressed(b, b.textContent === chosen); $('#card').hidden = !chosen; if (chosen) { const p = PARTS.find(p => p.name === chosen); $('#cName').textContent = chosen; $('#cText').textContent = TEXT[chosen]; $('#cNums').textContent = `${p.g.toFixed(1)} g, ${p.time}`; } };
  for (const p of PARTS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.name; pressed(b, false); b.onclick = () => choose(p.name); $('#parts').append(b); }
  $('#cClose').onclick = () => choose(chosen); $('#explode').oninput = e => { e.target.setAttribute('aria-valuetext', e.target.value + ' %'); settle(0); };
  $('#gear').onclick = e => { toggle(e.currentTarget); last = ''; R.ask(); }; $('#pull').onclick = e => { if (toggle(e.currentTarget)) pressed($('#gear'), true); last = ''; settle(); };
  let drawn = 1, drawJob = null; $('#draw').onclick = e => { drawJob = [drawn, toggle(e.currentTarget) ? 0 : 1, performance.now()]; R.ask(); };
  $('#swap').onclick = () => R.paint(!R.swap);
  $('#turn').onclick = () => { cancelAnimationFrame(spin); const o = orbit.target, d = R.c.position.clone().sub(o), a0 = Math.atan2(d.x, d.z), q = Math.hypot(d.x, d.z), s = performance.now(), f = t => { const k = calm ? 1 : clamp((t - s) / 1100), a = a0 + Math.PI * (1 - (1 - k) ** 3); R.c.position.x = o.x + q * Math.sin(a); R.c.position.z = o.z + q * Math.cos(a); R.ask(); if (k < 1 && playing) spin = requestAnimationFrame(f); }; f(s); };
  let down; canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]); canvas.addEventListener('pointerup', e => { if (!playing || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const b = canvas.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((e.clientX - b.x) / b.width * 2 - 1, 1 - (e.clientY - b.y) / b.height * 2), R.c); const hit = ray.intersectObjects(R.meshes.filter(m => m.visible && m.material.opacity === 1), false)[0]?.object.userData; if (hit?.printed) { if (hit.g !== chosen) choose(hit.g); } else if (chosen) choose(chosen); });
  const leave = () => { playing = false; orbit.enabled = false; delete story.dataset.play; cancelAnimationFrame(spin); if (chosen) choose(chosen); };

  // ---- the story ----
  R.tick = t => {
    const vh = innerHeight, wide = innerWidth > 960; let i = 0; beats.forEach((b, k) => { if (b.getBoundingClientRect().top <= vh * .55) i = k; });
    const box = beats[i].getBoundingClientRect(), s = clamp((vh * .55 - box.top) / box.height), kind = beats[i].dataset.beat;
    const ground = kind === 'hero' ? 'hot' : kind === 'go' ? (s < .3 ? 'hot' : 'paper') : kind === 'play' ? 'cool' : 'paper'; if (story.dataset.ground !== ground) story.dataset.ground = ground;
    const key = kind + (kind === 'play' ? $('#gear').ariaPressed : ''), fresh = key !== last; last = key; R.slide = 0;
    if (kind === 'play') {
      if (fresh) { R.tint([]); const gear = $('#gear').ariaPressed === 'true'; R.only(all.filter(g => gear || R.parts[g].some(m => !m.userData.gear))); if (!gear) for (const m of R.meshes) if (m.userData.gear) m.visible = false; }
      const e = place(t), k = calm ? +(s > .2) : part(s, .06, .42); if (drawJob) { const q = calm ? 1 : clamp((t - drawJob[2]) / 1500); drawn = mix(drawJob[0], drawJob[1], q); if (q === 1) drawJob = null; } R.print(Math.min(k, drawn));
      R.sx = wide ? .04 : 0; R.sy = wide ? .05 : .13;
      if (k >= 1 && !playing) { playing = true; R.look(PLAY); orbit.target.copy(R.t); orbit.enabled = true; story.dataset.play = ''; } else if (k < .9 && playing) leave();
      if (playing) { R.c.zoom = 1 / (1 + .75 * e); R.frame(); orbit.update(); } else { R.c.zoom = 1; R.look(blend(CAM[9], PLAY, ease(part(s, 0, .3)))); }
      if (jobs.size || drawJob) R.ask(); return;
    }
    if (playing) leave(); R.c.zoom = 1; R.ground(-3);
    if (kind === 'hero' || kind === 'go') {
      if (fresh) { R.only(all); R.tint([]); for (const g of all) R.put(g, REST); }
      let k = 1; if (kind === 'hero') { if (intro < 1) { t0 ||= t; intro = clamp((t - t0) / 2600); k = ease(intro) || .001; R.ask(); } R.sx = wide ? .22 : 0; R.sy = wide ? 0 : -.25; R.look(HERO); }
      else { intro = 1; k = calm ? +(s < .4) : 1 - part(s, .12, .62); R.sx = wide ? .2 : 0; R.sy = wide ? 0 : -.14; R.slide = calm ? 0 : -1.1 * part(s, .84, 1) ** 2; R.look(HERO); }
      R.print(k); return;
    }
    const n = +kind, st = STEPS[n], next = STEPS[n + 1]; R.sx = wide ? .17 : 0; R.sy = wide ? 0 : .13; R.print(0);
    if (fresh) { R.only([...st.show, ...Object.keys(st.move)]); R.tint(Object.keys(st.move)); for (const g of all) R.put(g, REST); }
    const k = calm ? +(s > .35) : part(s, .2, .74); for (const g in st.move) { const m = st.move[g]; R.put(g, along(m.path, ease(part(k, ...m.at)))); }
    if (!calm) R.slide = st.page && s < .16 ? 1.1 * (1 - s / .16) ** 3 : next?.page && s > .86 ? -1.1 * ((s - .86) / .14) ** 3 : 0;
    R.look(st.page || !n ? CAM[n] : blend(CAM[n - 1], CAM[n], ease(part(s, 0, .22))));
  };
  addEventListener('scroll', () => R.ask(), { passive: true }); addEventListener('resize', () => { last = ''; R.ask(); });
  new IntersectionObserver(e => { R.off = !e[0].isIntersecting; R.ask(); }).observe(story);
  R.ask(); if (location.hash === '#shot') window.R = R;
};
start().catch(e => console.error('3D view is not available, showing the picture instead.', e));
