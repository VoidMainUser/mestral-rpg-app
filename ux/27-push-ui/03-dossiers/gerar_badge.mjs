#!/usr/bin/env node
/* PU2 · Badge 96×96 (P1) — renderiza 03-dossiers/badge-96.svg → prints/badge-96.png (RGBA, fundo transparente).
 *   node ux/27-push-ui/03-dossiers/gerar_badge.mjs
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.dirname(__dirname);
const REPO = path.resolve(RAIZ, '..', '..');
const require = createRequire(path.join(REPO, 'app', 'e2e', 'package.json'));
const { chromium } = require('@playwright/test');
const svg = fs.readFileSync(path.join(__dirname, 'badge-96.svg'), 'utf8');

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 96, height: 96 }, deviceScaleFactor: 1 });
await p.setContent(`<!doctype html><html><head><style>html,body{margin:0;padding:0;background:transparent}svg{display:block}</style></head><body>${svg}</body></html>`);
await p.waitForTimeout(120);
const out = path.join(__dirname, 'prints', 'badge-96.png');
await p.screenshot({ path: out, omitBackground: true, clip: { x: 0, y: 0, width: 96, height: 96 } });
const d = fs.readFileSync(out);
console.log('badge:', out, d.length, 'bytes ·', d.readUInt32BE(16) + '×' + d.readUInt32BE(20), '· colorType', d[25]);
await b.close();
