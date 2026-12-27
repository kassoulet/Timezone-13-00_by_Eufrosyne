// node tools/musictest.mjs [URL] [--short] [--pictures] : music against picture (musiclib.mjs says how).
//   URL: a live page instead of web/; WEB=DIR: serve another copy of web/ (e.g. an older version)
//   --short: start, jumps and pause only; --pictures: only print a fingerprint of the paused picture at each jump time
import { fileURLToPath } from 'url';
import { A_END, DUR, SPEED } from '../web/timetable.js';
import { chiptuneRender, musicTest } from './musiclib.mjs';
const web = fileURLToPath(new URL('../web', import.meta.url));
await musicTest({
  web, root: process.env.WEB, canvas: '#c', ready: 'window.tz13 && tz13.ready',
  render: await chiptuneRender(web, 'vendor/chiptune3.worklet.js', { interpolationFilter: 8 }),
  modules: [{ file: 'assets/AUMAX.S3M', from: 0, secs: 228 }, { file: 'assets/PILIPS.S3M', from: A_END * SPEED, secs: 34 }],
  play: 'tz13.play()', pause: 'tz13.pause()', jump: t => `tz13.seek(${t})`, time: 'tz13.song()',
  playing: "document.querySelector('#pp').textContent === 'Pause'",
  jumps: [5.33, 47.7, 80.05, 121.3, 177.7, 200.2, 236.3, 244.4, 100.3], long: 215,
  end: { near: DUR - 4, is: `tz13.cur() > ${DUR - 0.01}` },
});
