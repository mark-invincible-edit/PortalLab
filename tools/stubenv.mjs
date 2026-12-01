// Shared by the logic tests (test_turret / test_boss / test_cutscene): copies src/ to a temp dir with every 'three' import pointed at
// tools/three_stub.mjs, so the REAL game classes run in plain Node (no rendering).
import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';

export async function loadSrc(tag) {
  const here = path.dirname(fileURLToPath(import.meta.url)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), `portallab_${tag}_`));
  const stub = pathToFileURL(path.join(here, 'three_stub.mjs')).href;
  (function copy(src, dst) {
    fs.mkdirSync(dst, { recursive: true });
    for (const f of fs.readdirSync(src)) {
      const s = path.join(src, f), d = path.join(dst, f);
      if (fs.statSync(s).isDirectory()) copy(s, d);
      else if (f.endsWith('.js')) fs.writeFileSync(d, fs.readFileSync(s, 'utf8').replace(/from 'three\/addons\/[^']*'/g, `from '${stub}'`).replace(/from 'three'/g, `from '${stub}'`));
    }
  })(path.join(here, '..', 'src'), path.join(tmp, 'src'));
  fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
  return { imp: (p) => import(pathToFileURL(path.join(tmp, 'src', p)).href), stub: await import(stub), cleanup: () => fs.rmSync(tmp, { recursive: true, force: true }) };
}
