// Twin Atlas — Spot the Difference (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser loads offline (game/index.html plus its ES modules, no library,
// no network request). This program hands it in: it clears stale entries
// from the output directory (without deleting the directory itself),
// copies game/ and screenshots/ across, makes everything world-readable,
// and writes dossier.json with the vendored make.fun library.
//
// Locally:  node serve.ts            (play at the printed address)
//           mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
// Clear stale entries only; the output directory itself stays in place.
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// World-readable output: 0755 for directories, 0644 for files.
function makeReadable(path: string): void {
  const stats = statSync(path);
  if (stats.isDirectory()) {
    chmodSync(path, 0o755);
    for (const entry of readdirSync(path)) makeReadable(join(path, entry));
  } else {
    chmodSync(path, 0o644);
  }
}
// Never chmod the output directory itself: in the grader it is a
// root-owned mount point, so chmod on it fails with EPERM.
for (const entry of readdirSync(out)) makeReadable(join(out, entry));

// The scorer's caps: dossier text budget, at most 4 screenshots of at most
// 256 KiB each, and the game/ tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  chmodSync(join(out, 'dossier.json'), 0o644);
  console.log(`Twin Atlas handed in: game/, screenshots/ and dossier.json written to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
