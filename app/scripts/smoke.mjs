// Smoke real: sobe o servidor (Processo filho) com DATA_DIR temporario e
// exercita health, setup, campanha, WS subscribe e rolagem 1d20 pelo WS.
// Uso: npm run smoke   (na pasta app)
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import net from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocket } from 'ws'

const APP_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SERVER_ENTRY = join(APP_ROOT, 'server', 'src', 'server.js')

function freePort() {
  return new Promise((resolvePort, reject) => {
    const server = net.createServer()
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolvePort(port))
    })
  })
}

async function waitForHealth(base, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs
  let lastError = null
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${base}/api/health`)
      if (response.ok) return response.json()
      lastError = new Error(`health status ${response.status}`)
    } catch (error) {
      lastError = error
    }
    await new Promise((r) => setTimeout(r, 150))
  }
  throw lastError ?? new Error('health timeout')
}

function cookieOf(response) {
  const setCookies = response.headers.getSetCookie?.() ?? []
  const raw = setCookies.find((value) => value.startsWith('mestral_sid='))
  if (!raw) throw new Error('cookie de sessao ausente na resposta')
  return raw.split(';')[0]
}

function waitForFrame(ws, predicate, timeoutMs = 5000) {
  return new Promise((resolveFrame, reject) => {
    const timer = setTimeout(() => {
      ws.off('message', onMessage)
      reject(new Error('timeout aguardando frame WS'))
    }, timeoutMs)
    function onMessage(data) {
      let frame
      try {
        frame = JSON.parse(String(data))
      } catch {
        return
      }
      if (!predicate(frame)) return
      clearTimeout(timer)
      ws.off('message', onMessage)
      resolveFrame(frame)
    }
    ws.on('message', onMessage)
  })
}

async function main() {
  const dataDir = mkdtempSync(join(tmpdir(), 'mestral-smoke-'))
  const port = await freePort()
  const base = `http://127.0.0.1:${port}`
  const child = spawn(process.execPath, [SERVER_ENTRY], {
    env: {
      ...process.env,
      NODE_ENV: 'test',
      HOST: '127.0.0.1',
      PORT: String(port),
      DATA_DIR: dataDir,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let stderr = ''
  child.stderr.on('data', (chunk) => {
    stderr += String(chunk)
  })
  try {
    const health1 = await waitForHealth(base)
    if (health1.status !== 'ok') throw new Error(`health inicial: ${JSON.stringify(health1)}`)
    console.log(`PASS health inicial: status=${health1.status} schemaVersion=${health1.schemaVersion}`)

    const setup = await fetch(`${base}/api/auth/setup`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        email: 'smoke@example.com',
        name: 'Smoke Mestre',
        password: 'senha-smoke-123',
      }),
    })
    if (setup.status !== 201) throw new Error(`setup status ${setup.status}: ${await setup.text()}`)
    const cookie = cookieOf(setup)
    console.log(`PASS setup: 201 cookie=${cookie.split('=')[0]}`)

    const campaignRes = await fetch(`${base}/api/campaigns`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ name: 'Mesa Smoke', requestId: 'smoke-campaign-1' }),
    })
    if (campaignRes.status !== 201) {
      throw new Error(`campanha status ${campaignRes.status}: ${await campaignRes.text()}`)
    }
    const { campaign } = await campaignRes.json()
    console.log(`PASS campanha: 201 id=${campaign.id}`)

    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`, {
      headers: { cookie, origin: base },
    })
    await new Promise((resolveOpen, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout abrindo WS')), 5000)
      ws.once('open', () => {
        clearTimeout(timer)
        resolveOpen()
      })
      ws.once('error', (error) => {
        clearTimeout(timer)
        reject(error)
      })
    })
    ws.send(JSON.stringify({ type: 'subscribe', campaignId: campaign.id }))
    const subscribed = await waitForFrame(ws, (frame) => frame.type === 'subscribed')
    if (subscribed.campaignId !== campaign.id) throw new Error('subscribed campaignId divergente')
    console.log(`PASS WS subscribe: ${JSON.stringify(subscribed)}`)

    const rollPromise = waitForFrame(
      ws,
      (frame) => frame.type === 'event' && frame.event?.type === 'roll',
    )
    const rollRes = await fetch(`${base}/api/campaigns/${campaign.id}/rolls`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie },
      body: JSON.stringify({ expression: '1d20', requestId: 'smoke-roll-1' }),
    })
    if (rollRes.status !== 201) throw new Error(`roll status ${rollRes.status}: ${await rollRes.text()}`)
    const { roll } = await rollRes.json()
    const rollEvent = await rollPromise
    console.log(
      `PASS rolagem 1d20: HTTP total=${roll.result.total} + WS event.id=${rollEvent.event.id} tipo=${rollEvent.event.type}`,
    )
    if (roll.result.total < 1 || roll.result.total > 20) throw new Error('total fora de 1..20')

    ws.close()
    console.log('SMOKE OK')
  } catch (error) {
    console.error(`SMOKE FALHOU: ${error?.message ?? error}`)
    if (stderr) console.error(stderr.split('\n').slice(-20).join('\n'))
    process.exitCode = 1
  } finally {
    child.kill()
    await new Promise((resolveExit) => {
      const timer = setTimeout(() => {
        try {
          child.kill('SIGKILL')
        } catch {
          // ja morto
        }
        resolveExit()
      }, 3000)
      child.once('exit', () => {
        clearTimeout(timer)
        resolveExit()
      })
    })
    try {
      rmSync(dataDir, { recursive: true, force: true })
    } catch {
      // diretorio temporario ja removido
    }
  }
}

await main()
