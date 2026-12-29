// Pós-build do PWA: calcula a versão (hash do precache), gera dist/sw.js a partir de sw/sw-template.js
// e confere que o app shell existe. Rodado por `npm run build -w web`.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(WEB, 'dist')

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('pwa-build: dist/index.html não existe — rode `vite build` antes.')
  process.exit(1)
}

function listar(dir) {
  const out = []
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome)
    const st = statSync(p)
    if (st.isDirectory()) out.push(...listar(p))
    else out.push(p)
  }
  return out
}

const arquivos = listar(DIST)
  .map((p) => '/' + relative(DIST, p).split(sep).join('/'))
  .filter((p) => p !== '/sw.js' && !p.endsWith('.map') && p !== '/index.html')
  .sort()

const precache = ['/', '/index.html', ...arquivos]
const hash = createHash('sha256')
for (const rel of precache) {
  const p = rel === '/' ? join(DIST, 'index.html') : join(DIST, rel)
  hash.update(rel)
  hash.update(readFileSync(p))
}
const versao = hash.digest('hex').slice(0, 12)

const template = readFileSync(join(WEB, 'sw', 'sw-template.js'), 'utf8')
const sw = template
  .replace('__VERSION__', versao)
  .replace('__PRECACHE__', JSON.stringify(precache, null, 2))

writeFileSync(join(DIST, 'sw.js'), sw)
console.log('pwa-build: sw.js versão', versao, '·', precache.length, 'arquivos no precache')
