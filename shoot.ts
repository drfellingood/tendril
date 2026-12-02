// Takes the screenshots in screenshots/ from the real game: starts headless Chrome, opens
// each staged scene listed in shots.json on the local server (node serve.ts), waits until
// the page marks itself ready, and saves Chrome's own JPEG capture of it.
// Node 22.18+, standard library only:   node serve.ts   then   node shoot.ts [--port 8080]
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const argv = process.argv.slice(2);
const option = (name: string, fallback: string): string => {
  const at = argv.indexOf(name);
  return at === -1 ? fallback : argv[at + 1]!;
};
const chromePath = option('--chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe');
const sitePort = Number(option('--port', '8080'));
const devtoolsPort = 9334;
const scenes: { name: string; query: string; quality?: number }[] = JSON.parse(readFileSync(join(repoRoot, 'shots.json'), 'utf8'));

const chrome = spawn(chromePath, [
  '--headless=new',
  `--remote-debugging-port=${devtoolsPort}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'tendril-shoot-'))}`,
  '--window-size=1280,720',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  'about:blank',
], { stdio: 'ignore' });

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** The devtools websocket of Chrome's first page, once Chrome is up. */
async function findPage(): Promise<string> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const targets = await (await fetch(`http://127.0.0.1:${devtoolsPort}/json/list`)).json();
      const page = targets.find((t: { type: string }) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // Not listening yet.
    }
    await wait(200);
  }
  throw new Error('headless Chrome never opened a page');
}

const socket = new WebSocket(await findPage());
await new Promise((done) => socket.addEventListener('open', done, { once: true }));
let callId = 0;
const pending = new Map<number, (value: any) => void>();
socket.addEventListener('message', (event) => {
  const reply = JSON.parse(String(event.data));
  const resolve = pending.get(reply.id);
  if (resolve) {
    pending.delete(reply.id);
    resolve(reply.result ?? reply.error);
  }
});
function call(method: string, params: object = {}): Promise<any> {
  callId += 1;
  socket.send(JSON.stringify({ id: callId, method, params }));
  return new Promise((resolve) => pending.set(callId, resolve));
}

await call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
for (const scene of scenes) {
  await call('Page.navigate', { url: `http://localhost:${sitePort}/${scene.query}` });
  for (let tries = 0; tries < 100; tries += 1) {
    const ready = await call('Runtime.evaluate', { expression: 'document.body?.dataset.ready === "true"', returnByValue: true });
    if (ready.result?.value === true) break;
    await wait(100);
  }
  await wait(300);
  const shot = await call('Page.captureScreenshot', { format: 'jpeg', quality: scene.quality ?? 86 });
  const jpeg = Buffer.from(shot.data, 'base64');
  writeFileSync(join(repoRoot, 'screenshots', scene.name), jpeg);
  console.log(`screenshots/${scene.name}: ${jpeg.length} bytes`);
}
socket.close();
chrome.kill();
