// The rack in 3D. Above the print height it is a line drawing, below it is the real thing.
import * as T from './vendor/three.js';
export { T };
export const PRINTED = { 'Lower frame': 'black', 'Upper frame': 'white', Lid: 'black', Door: 'black', 'Switch insert': 'black', 'Pi insert': 'black' };
export const groupOf = n => { let m = n.match(/^REF (?:PC|Dark|Red|Face|Mesh|Button) (\d)/); if (m) return 'PC ' + m[1]; if (m = n.match(/^M4 (\d)/)) return 'Screw ' + m[1]; if (/^REF Brick/.test(n)) return 'Bricks'; if (/^REF (Switch|Port |Led )/.test(n)) return 'Switch'; if (/^REF Key/.test(n)) return 'Keys'; if (/^REF/.test(n)) return 'Pi'; return n; };
const srgb = c => new T.Color(c).convertLinearToSRGB();
let file; export const load = url => file ??= new T.GLTFLoader().loadAsync(url).then(g => g.scene);

export class Rack {
  constructor(host, scene, { ratio = 2, line = 1.25, keep = false, extras = true } = {}) {
    Object.assign(this, { host, line, parts: {}, meshes: [], cam: { dir: [-.5, .3, .8], at: [0, 95, 153], r: 215 }, sx: 0, sy: 0, zoom: 1 });
    const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: keep });
    r.setPixelRatio(Math.min(devicePixelRatio, ratio)); r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true;
    this.s = new T.Scene(); this.c = new T.PerspectiveCamera(22, 1, .05, 12);
    const pm = new T.PMREMGenerator(r), room = new T.RoomEnvironment(); this.s.environment = pm.fromScene(room, .04).texture; this.s.environmentIntensity = .8; room.dispose();
    const l = new T.DirectionalLight(0xffffff, 2.5); l.position.set(-.5, .95, .75); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 5; l.shadow.normalBias = .0015; const q = l.shadow.camera; q.left = q.bottom = -.5; q.right = q.top = .5; q.near = .1; q.far = 3; this.s.add(l);
    this.floor = new T.Mesh(new T.PlaneGeometry(6, 6), new T.ShadowMaterial({ opacity: 0 })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true; this.s.add(this.floor);
    this.u = { uPrint: { value: 1 }, uGlow: { value: 0 }, uHot: { value: srgb('#ff5a1f') }, uActive: { value: srgb('#ff5a1f') } };
    const root = this.root = scene.clone(true); this.s.add(root);
    const list = []; root.traverse(m => m.isMesh && list.push(m));
    if (extras) this.extras(list[0].parent, list);
    for (const m of list) this.dress(m);
    host.append(r.domElement); new ResizeObserver(() => this.size()).observe(host); this.paint(false); this.size();
  }
  // Rubber feet and the four M2.5 screws are bought parts that the CAD file leaves out
  extras(parent, list) {
    const cyl = (name, rad, h, x, y, z, color) => { const g = new T.CylinderGeometry(rad, rad, h, 24); g.rotateX(Math.PI / 2); g.translate(x, y, z + h / 2); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness: .8 })); m.name = name; parent.add(m); list.push(m); };
    for (const x of [-94, 94]) for (const y of [7, 183]) cyl('Feet', 6, 3, x, y, -3, '#16181a');
    for (const x of [28.5, 77.5]) for (const y of [24.3, 82.3]) { cyl('Small screws', 2, 1.7, x, y, 255.95, '#b7bdc4'); cyl('Small screws', 1.1, 5, x, y, 251, '#b7bdc4'); }
  }
  dress(m) {
    const name = m.name.replaceAll('_', ' '), g = groupOf(name), printed = g in PRINTED && !/^REF/.test(name), dark = /^REF (Dark|Hole|Port)/.test(name), old = m.material;
    const ink = { value: srgb(dark ? '#23272c' : printed || /^M4|Small|Feet|Test|Blank/.test(name) ? '#ffffff' : '#e8ebee') }, u = { ...this.u, uInk: ink, uTint: { value: 0 } };
    m.material = new T.MeshStandardMaterial({ color: old.color.clone(), metalness: old.metalness, roughness: old.roughness, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    m.material.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vPy;varying vec3 vWn;').replace('#include <project_vertex>', '#include <project_vertex>\nvPy=(modelMatrix*vec4(transformed,1.)).y;vWn=mat3(modelMatrix)*objectNormal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPy;varying vec3 vWn;uniform float uPrint,uGlow,uTint;uniform vec3 uInk,uHot,uActive;').replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float up=vPy-uPrint;vec3 wn=normalize(vWn);
        if(up>0.)gl_FragColor.rgb=mix(uInk,uInk.r>.5?uActive:uInk,uTint)*(.93+.07*wn.y+(.04*wn.z));
        else gl_FragColor.rgb*=1.-uGlow*.35*exp(up*38.)*step(.5,fract(vPy*420.));
        gl_FragColor.rgb=mix(gl_FragColor.rgb,uHot,uGlow*smoothstep(.0035,.0,abs(up)));`); };
    m.castShadow = m.receiveShadow = true;
    const fine = /^REF (Mesh|Face|Led|Hole)/.test(name), lm = new T.LineMaterial({ color: 0x15181c, linewidth: this.line * (fine ? .55 : 1), transparent: true }), lu = { uSoft: { value: .2 }, uLine: { value: srgb('#000000') } };
    lm.onBeforeCompile = s => { Object.assign(s.uniforms, this.u, lu);
      s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vPy;\nvoid main() {\nvPy=(modelMatrix*vec4(position.y<.5?instanceStart:instanceEnd,1.)).y;');
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vPy;uniform float uPrint,uSoft;uniform vec3 uLine;\nvoid main() {').replace(/}\s*$/, 'if(vPy<=uPrint){gl_FragColor.rgb=uLine;gl_FragColor.a*=uSoft;}}'); };
    const e = new T.LineSegments2(new T.LineSegmentsGeometry().fromEdgesGeometry(new T.EdgesGeometry(m.geometry, 24)), lm); e.raycast = () => {}; m.add(e);
    m.userData = { name, g, printed, u, lu, edge: e, fine, gear: /^REF|Feet|Small/.test(name) }; (this.parts[g] ??= []).push(m); this.meshes.push(m);
  }
  size() { const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setSize(w, h, false); this.look(this.cam); }
  // dir: from the target towards the camera (x right, y up, z to the front). at: target in rack mm. r: radius in mm that must stay in view.
  look(cam) { this.cam = cam; const d = new T.Vector3(...cam.dir).normalize(), t = this.t = new T.Vector3(cam.at[0], cam.at[2], -cam.at[1]).divideScalar(1000), free = [this.w * (1 - 2 * Math.abs(this.sx)), this.h * (1 - 2 * Math.abs(this.sy))], half = Math.tan(this.c.fov * Math.PI / 360) * Math.min(1, Math.min(...free) / this.h);
    this.c.position.copy(t).addScaledVector(d, cam.r / 1000 / Math.sin(Math.atan(half)) / this.zoom); this.c.lookAt(t); this.frame(); }
  frame() { this.c.aspect = this.w / this.h; const x = (this.sx + (this.slide || 0)) * this.w, y = this.sy * this.h; this.c.setViewOffset(this.w, this.h, -x, y, this.w, this.h); this.c.updateProjectionMatrix(); this.ask(); }
  put(g, p) { for (const m of this.parts[g] || []) m.position.set(...p); }
  only(list) { const s = new Set(list); for (const g in this.parts) for (const m of this.parts[g]) m.visible = s.has(g); }
  tint(list) { const s = new Set(list); for (const m of this.meshes) m.userData.u.uTint.value = s.has(m.userData.g) ? 1 : 0; }
  // k = 0: all drawing, 1: all real
  print(k) { this.u.uPrint.value = k >= 1 ? 9 : k <= 0 ? -9 : -.01 + k * .33; this.u.uGlow.value = k > 0 && k < 1 ? 1 : 0; this.floor.material.opacity = .24 * Math.max(0, Math.min(1, k * 1.4)); this.floor.visible = k > 0; this.ask(); }
  paint(swap) { this.swap = swap; for (const m of this.meshes) { const d = m.userData; let dark = m.material.color.getHSL({}).l < .3; if (d.printed) { dark = (PRINTED[d.g] === 'black') !== swap; m.material.color.set(dark ? 0x24282d : 0xf1f1ee); m.material.roughness = .62; } d.lu.uLine.value = srgb(dark ? '#ffffff' : '#000000'); d.lu.uSoft.value = /^M4/.test(d.name) ? 0 : dark ? .17 : .24; } this.ask(); }
  focus(g) { for (const m of this.meshes) { const f = !g || m.userData.g === g, a = m.material; a.transparent = !f; a.opacity = f ? 1 : .08; a.depthWrite = f; a.needsUpdate = true; m.castShadow = f; m.userData.edge.visible = f; } this.ask(); }
  ground(z) { this.floor.position.y = z / 1000 - .0005; }
  ask() { if (this.busy || this.off) return; this.busy = true; requestAnimationFrame(t => { this.busy = false; this.tick?.(t); this.render(); }); }
  render() { this.r.render(this.s, this.c); }
  // screen position (0 to 1) of a point in rack mm
  spot([x, y, z]) { const v = new T.Vector3(x, z, -y).divideScalar(1000).project(this.c); return [(v.x + 1) / 2, (1 - v.y) / 2]; }
}
