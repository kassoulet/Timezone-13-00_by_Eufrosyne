// node tools/rowtest.mjs : does the timetable fit the music?  Every row of both modules at its time in web/timetable.js, against
// the moment the page's own libopenmpt (the worklet, run here) plays it, 32 samples at a time.
import fs from 'fs';
import { RATE, ROW, ORD, SPEED } from '../web/timetable.js';
const web = new URL('../web/', import.meta.url), BLOCK = 32, LIMIT = 2;      // ms
let Processor, where;
globalThis.AudioWorkletProcessor = class { constructor() { this.port = { postMessage: m => { if (m.cmd === 'pos') where = m; if (m.cmd === 'end') where = null; } }; } };
globalThis.registerProcessor = (_, c) => { Processor = c; }; globalThis.sampleRate = RATE; globalThis.currentTime = 0;
await import(new URL('vendor/chiptune3.worklet.js', web)); await new Promise(r => setTimeout(r, 300));
let bad = 0; const check = (ok, text) => { console.log((ok ? 'ok   ' : 'FAIL ') + text); if (!ok) bad++; };
for (const [name, orders] of [['AUMAX', 34], ['PILIPS', 5]]) {
  const m = new Processor(), send = (cmd, val) => m.handleMessage_({ data: { cmd, val } }), rows = [], l = new Float32Array(BLOCK), r = new Float32Array(BLOCK);
  send('config', { repeatCount: 0, stereoSeparation: 100, interpolationFilter: 1 }); send('play', fs.readFileSync(new URL(`assets/${name}.S3M`, web)));
  for (let n = 0; ; n++) {
    m.process([], [[l, r]], {}); if (!where) break;
    const last = rows.at(-1); if (!last || last[0] !== where.order || last[1] !== where.row) rows.push([where.order, where.row, n * BLOCK / RATE]);
  }
  const end = rows.pop()[2];                                                 // the song's end is reported as its start
  const far = speed => rows.reduce((w, [o, row, t], i) => o * 64 + row === i ? Math.max(w, Math.abs((o * ORD + row * ROW) * speed - t)) : Infinity, 0) * 1000;
  check(rows.length === orders * 64 && far(SPEED) < LIMIT, `${name}: ${rows.length} rows, end ${end.toFixed(2)} s, furthest ${far(SPEED).toFixed(2)} ms (without SPEED ${far(1).toFixed(1)} ms)`);
}
console.log(bad ? `${bad} check(s) failed` : 'all checks passed'); process.exit(bad ? 1 : 0);
