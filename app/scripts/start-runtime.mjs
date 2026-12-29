// Runtime de producao: com LITESTREAM_ENABLED=true e litestream disponivel,
// executa `litestream replicate -exec "node server/src/server.js"`; caso
// contrario roda o servidor Node direto. Sinais sao repassados ao filho.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const APP_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const serverEntry = join(APP_ROOT, 'server', 'src', 'server.js')

const litestreamEnabled = process.env.LITESTREAM_ENABLED === 'true'
const litestreamConfig = process.env.LITESTREAM_CONFIG || join(APP_ROOT, 'litestream.yml')
const useLitestream = litestreamEnabled && existsSync(litestreamConfig)

const child = useLitestream
  ? spawn('litestream', ['replicate', '-config', litestreamConfig, '-exec', `node ${serverEntry}`], {
      stdio: 'inherit',
      env: process.env,
    })
  : spawn(process.execPath, [serverEntry], { stdio: 'inherit', env: process.env })

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    try {
      child.kill(signal)
    } catch {
      // filho ja encerrado
    }
  })
}

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal)
  else process.exit(code ?? 1)
})
