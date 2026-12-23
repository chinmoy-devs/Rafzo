// Renders sprites with headless Chrome.  node bake.mjs <bundle.js> <out dir> <key regex>
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [bundle, out, pattern = '.'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const port = 9000 + Math.floor(Math.random() * 900);
const chrome = spawn(
  process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'bake-'))}`, '--no-first-run', 'about:blank'],
  { stdio: 'ignore' }
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let page;
for (let i = 0; i < 80 && !page; i++) {
  try {
    page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page');
  } catch {}
  await sleep(200);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  waiting.get(d.id)?.(d.result);
  waiting.delete(d.id);
};
const run = (expression) =>
  new Promise((r) => {
    waiting.set(++id, r);
    ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, returnByValue: true, awaitPromise: true } }));
  }).then((r) => {
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
    return r.result.value;
  });

try {
  await run(readFileSync(bundle, 'utf8') + ';0');
  const keys = (await run('baker.keys')).filter((k) => new RegExp(pattern).test(k));
  for (const key of keys) {
    const shot = await run(`baker.shoot(${JSON.stringify(key)})`);
    writeFileSync(join(out, `${key}.png`), Buffer.from(shot.data, 'base64'));
    writeFileSync(join(out, `${key}.json`), JSON.stringify({ ppu: shot.ppu, extra: shot.extra }));
  }
  console.log(`${pattern}: ${keys.length} pictures`);
} finally {
  chrome.kill();
}
process.exit(0);
