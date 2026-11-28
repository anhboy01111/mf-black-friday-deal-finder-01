// DealDesk Black Friday 2026 — Static Site & Dossier Builder (Node 22)
// Authored fresh for black-friday-deal-finder-01 by @tuanpham3080

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyDir(src: string, dst: string): void {
  if (!existsSync(src)) return;
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(src)) {
    if (name.startsWith('.')) continue;
    const p = join(src, name);
    const st = statSync(p);
    if (st.isDirectory()) {
      copyDir(p, join(dst, name));
    } else if (st.isFile()) {
      copyFileSync(p, join(dst, name));
    }
  }
}

mkdirSync(out, { recursive: true });
copyDir(join(here, 'app'), join(out, 'app'));
copyDir(join(here, 'screenshots'), join(out, 'screenshots'));

const dossier = buildDossier(out, {
  text_max_bytes: 65_536,
  screenshots: { max: 4, max_bytes: 262_144 },
  app: { max_files: 400, max_bytes: 4_194_304 },
});
writeFileSync(join(out, 'dossier.json'), dossier);
process.stdout.write(`[DealDesk 2026] Built app/, screenshots/, and dossier.json in ${out}\n`);
