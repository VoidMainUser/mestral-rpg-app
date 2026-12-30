// Encerra o servidor efêmero e remove o DATA_DIR temporário. Não apaga
// o state (fica para depuração local; está no .gitignore).
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const STATE_PATH = join(resolve(HERE, '..'), '.e2e-state.json')

export default async function globalTeardown() {
  const state = globalThis.__E2E_STATE__ ?? (existsSync(STATE_PATH) ? JSON.parse(readFileSync(STATE_PATH, 'utf8')) : null)
  if (!state) return
  // servidor externo (E2E_BASE_URL): não encerra nem apaga DATA_DIR alheio
  const externo = !state.pid
  if (state.pid && !externo) {
    try { process.kill(state.pid, 'SIGTERM') } catch { /* já morto */ }
    await new Promise((r) => setTimeout(r, 600))
    try { process.kill(state.pid, 'SIGKILL') } catch { /* já morto */ }
  }
  if (state.dataDir) {
    try { rmSync(state.dataDir, { recursive: true, force: true }) } catch { /* Windows pode segurar handles; warn */ }
  }
  console.log(`[e2e] teardown: servidor ${state.pid ?? '?'} encerrado, dataDir ${state.dataDir ?? '(n/a)'} removido`)
}
