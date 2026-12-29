// Build da raiz: o servidor e ESM puro (sem passo de compilacao). Quando o
// workspace app/web existir (B3), delega para `npm run build -w web`.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const APP_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const webManifest = join(APP_ROOT, 'web', 'package.json')

if (!existsSync(webManifest)) {
  console.log('build: app/web ainda nao existe (card B3) — servidor e ESM puro, nada a compilar.')
  process.exit(0)
}
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const result = spawnSync(npm, ['run', 'build', '-w', 'web'], { cwd: APP_ROOT, stdio: 'inherit' })
process.exit(result.status ?? 1)
