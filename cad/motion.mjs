// Walks every part along its assembly path and looks for anything it hits on the way. Needs build/rack.sc from check.sh.
// Order: switch, Pi and keystones into their inserts; bricks, upper frame, lid, screws, then PCs, inserts and door from the front.  node motion.mjs
import fs from 'fs'; import { spawn } from 'child_process';
const SC = process.env.SOLIDCRAFT || 'solidcraft-cli';
const all = JSON.parse(fs.readFileSync('build/e-rack.json', 'utf8')).bodies.map(b => b.name), has = r => all.filter(n => r.test(n));
const front = [[-150, 1.7], [-100, 1.7], [-60, 1.7], [-30, 1.7], [-10, 1.7], [-3, 1.7], [0, 1.7], [0, .8]].map(([y, z]) => [0, y, z]), down = [15, 13, 10, 6, 3, 1, .3].map(z => [0, 0, z]);
const bricks = has(/^REF Brick/), low = ['Lower frame', ...bricks], up = ['Upper frame'], rest = p => all.filter(n => !p.includes(n));
const pc = i => has(new RegExp(`^REF (PC|Dark|Red|Face|Mesh|Button) ${i}$`)), sw = has(/^(Switch insert|REF Switch|REF Port |REF Led )/), pi = has(/^(Pi insert|REF (Pi|Cooler|Usb|Hole|Key))/);
const board = has(/^REF (Pi|Cooler|Usb|Hole)/), box = sw.slice().filter(n => n !== 'Switch insert'), drop = [60, 40, 25, 12, 6, 3, 1, .2].map(z => [0, 0, z]);
const jobs = [['Switch in tray', box, ['Switch insert'], drop], ['Pi in tray', board, ['Pi insert', ...has(/^REF Key/)], [...drop.map(([x, y, z]) => [x, 5, z]), [0, 3, .2], [0, 1, .2], [0, 0, .1]]], ['Keystones', has(/^REF Key/), ['Pi insert'], [40, 20, 10, 5, 2, .2].map(y => [0, y, 0])],
  ['Power bricks', bricks, ['Lower frame'], [200, 150, 90, 40, 10, .5].map(z => [0, 0, z])], ['Upper frame', up, low, down], ['Lid', ['Lid'], [...low, ...up], down],
  ...[-1, 1].map(s => { const b = has(s < 0 ? /^M4 [1256]$/ : /^M4 [3478]$/); return [`Screws ${s < 0 ? 'left' : 'right'}`, b, rest(b), [14, 9, 5, 2].map(x => [s * x, 0, 0])]; }),
  ...[0, 1, 2].map(i => [`PC ${i + 1}`, pc(i), rest(pc(i)), front]), ['Switch insert', sw, rest(sw), front], ['Pi insert', pi, rest(pi), front], ['Door', ['Door'], rest(['Door']), front.map(([x, y, z]) => [x, y, z])]];
// One headless SolidCraft per part, spoken to over MCP (JSON lines on stdin/stdout)
const run = async ([name, bodies, against, path]) => {
  const c = spawn(SC, ['mcp', '--headless', '--in', 'build/rack.sc'], { stdio: ['pipe', 'pipe', 'ignore'] }), wait = new Map(); let id = 0, buf = '';
  c.stdout.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const l = buf.slice(0, i); buf = buf.slice(i + 1); try { const m = JSON.parse(l); wait.get(m.id)?.(m); } catch { } } });
  const ask = (method, params) => new Promise(r => { wait.set(++id, r); c.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n'); });
  const call = async (cmd, params) => { const m = await ask('tools/call', { name: 'call_command', arguments: { id: cmd, params } }); if (m.error || m.result.isError) throw new Error(JSON.stringify(m.error || m.result).slice(0, 300)); const j = JSON.parse(m.result.content.find(x => x.type === 'text').text); return j.result ?? j; };
  const out = []; let at = [0, 0, 0], err;
  try { await ask('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'motion', version: '1' } }); c.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
    for (const p of path) { await call('solid.move', { bodies, translate: p.map((v, i) => +(v - at[i]).toFixed(3)) }); at = p; out.push(await call('inspect.interference', { bodies, against, budget_s: 60 })); } } catch (e) { err = e.message; }
  c.kill(); return [name, path, out, err];
};
let bad = 0; for (const [name, path, res, err] of await Promise.all(jobs.map(run))) {
  if (err || res.length !== path.length || res.some(r => !Array.isArray(r.interferences))) { bad++; console.log(name, 'NOT CHECKED', err || JSON.stringify(res[0]).slice(0, 300)); continue; }
  const hits = res.flatMap((r, i) => [...r.interferences.map(x => `at ${path[i]}: ${x.a?.name ?? x.a} | ${x.b?.name ?? x.b} ${(x.volume_mm3 ?? 0).toFixed(1)} mm3`), ...(r.unchecked?.length || r.truncated ? [`at ${path[i]}: incomplete`] : [])]); bad += hits.length;
  console.log(name.padEnd(14), path.length, 'positions', hits.length ? '\n   ' + hits.join('\n   ') : 'free');
}
console.log(bad ? `${bad} problems` : 'Every part reaches its place without hitting anything.'); process.exitCode = bad ? 1 : 0;
