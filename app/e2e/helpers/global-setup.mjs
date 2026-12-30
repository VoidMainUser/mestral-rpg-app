// Sobe app/server com DATA_DIR temporário em porta efêmera, certo do
// build de app/web, faz seed determinístico via API pública e grava o
// estado em .e2e-state.json (lido pelas fixtures). Limpeza no teardown.
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import net from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const E2E_ROOT = resolve(HERE, '..')
const APP_ROOT = resolve(E2E_ROOT, '..')
const SERVER_ENTRY = join(APP_ROOT, 'server', 'src', 'server.js')
const STATE_PATH = join(E2E_ROOT, '.e2e-state.json')
const GM = { email: 'gm@e2e.local', name: 'Mestra E2E', password: 'senha-e2e-gm-123' }
const PLAYER = { email: 'jogador@e2e.local', name: 'Jogadora E2E', password: 'senha-e2e-jog-123' }
const VISITOR = { email: 'visitante@e2e.local', name: 'Visitante E2E', password: 'senha-e2e-vis-123' }

function freePort() {
  return new Promise((res, rej) => {
    const s = net.createServer()
    s.on('error', rej)
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)) })
  })
}

async function waitForHealth(base, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs
  let last = null
  while (Date.now() < deadline) {
    try { const r = await fetch(`${base}/api/health`); if (r.ok) return r.json(); last = new Error(`health ${r.status}`) }
    catch (e) { last = e }
    await new Promise((r) => setTimeout(r, 200))
  }
  throw last ?? new Error('health timeout')
}

function cookieOf(res) {
  const all = res.headers.getSetCookie?.() ?? []
  const raw = all.find((v) => v.startsWith('mestral_sid='))
  if (!raw) throw new Error('cookie mestral_sid ausente')
  return raw.split(';')[0]
}

async function api(base, path, { method = 'GET', body, cookie, origin } = {}) {
  const headers = {}
  if (body !== undefined) headers['content-type'] = 'application/json'
  if (cookie) headers.cookie = cookie
  if (method !== 'GET') headers.origin = origin ?? base
  const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  const text = await res.text()
  let json = null
  try { json = JSON.parse(text) } catch { /* sem corpo */ }
  return { status: res.status, json, text, headers: res.headers, setCookie: cookieOfSafe(res) }
}
function cookieOfSafe(res) { try { return cookieOf(res) } catch { return null } }

async function ensureBuilt() {
  const dist = join(APP_ROOT, 'web', 'dist', 'index.html')
  if (process.env.E2E_SKIP_BUILD === '1' && existsSync(dist)) return
  if (existsSync(dist) && process.env.E2E_SKIP_BUILD === '1') return
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  // Build fresco garante que a suíte testa o código atual, não um dist velho.
  try {
    execFileSync(npm, ['run', 'build'], { cwd: APP_ROOT, stdio: 'pipe', shell: process.platform === 'win32' })
  } catch (e) {
    // Se um dist já existir e o build falhar por ambiente, seguimos com ele
    // (o erro fica registrado no state para o relatório).
    if (!existsSync(dist)) throw e
    console.warn('[e2e] build falhou; usando dist existente:', String(e.stderr ?? e.message).slice(0, 500))
  }
}

export default async function globalSetup() {
  await ensureBuilt()
  // E2E_BASE_URL: reusa um servidor já de pé (diagnóstico/CI com serviço
  // dedicado); o teardown não o encerra nem apaga o DATA_DIR alheio.
  const externalBase = process.env.E2E_BASE_URL || null
  const dataDir = externalBase ? null : mkdtempSync(join(tmpdir(), 'mestral-e2e-'))
  const port = externalBase ? Number(new URL(externalBase).port) : await freePort()
  const base = externalBase ?? `http://127.0.0.1:${port}`
  let child = null
  let pid = null
  if (!externalBase) {
    // Sobe via supervisor separado e sai: servidor órfão/desvinculado do
    // runner. Como filho direto do runner, travava sob carga no Windows
    // (health timeout com CPU baixa; externo ao runner, roda liso).
    const supervisor = spawn(process.execPath, [join(HERE, 'supervisor.mjs'), SERVER_ENTRY, String(port), dataDir], {
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    pid = await new Promise((resolvePid, rejectPid) => {
      let buf = ''
      supervisor.stdout.on('data', (c) => { buf += String(c) })
      supervisor.on('error', rejectPid)
      supervisor.on('close', (code) => {
        if (code !== 0) return rejectPid(new Error(`[e2e] supervisor saiu code=${code}`))
        const parsed = Number(buf.trim().split('\n')[0])
        if (!Number.isFinite(parsed) || parsed <= 0) return rejectPid(new Error(`[e2e] supervisor sem pid: ${buf.slice(0, 200)}`))
        resolvePid(parsed)
      })
    })
    child = null // servidor órfão: teardown encerra por PID; sem handle vivo aqui
  }
  let stderr = ''
  if (child) {
    child.stderr.on('data', (c) => { stderr += String(c) })
    if (process.env.E2E_SERVER_LOG) {
      const { appendFileSync } = await import('node:fs')
      const logPath = join(E2E_ROOT, process.env.E2E_SERVER_LOG)
      child.stdout.on('data', (c) => appendFileSync(logPath, String(c)))
      child.stderr.on('data', (c) => appendFileSync(logPath, '[err] ' + String(c)))
    }
    child.on('exit', (code) => { if (code && code !== 0) console.error(`[e2e] servidor saiu cedo code=${code}\n${stderr.slice(-2000)}`) })
  }

  try {
    await waitForHealth(base)
  } catch (e) {
    try { child?.kill() } catch { /* ignore */ }
    throw new Error(`[e2e] servidor não subiu: ${e.message}\n${stderr.slice(-2000)}`)
  }

  // --- seed determinístico via API pública (setup → campanha → convite → jogador)
  const setup = await api(base, '/api/auth/setup', { method: 'POST', body: GM })
  if (setup.status !== 201) throw new Error(`setup ${setup.status}: ${setup.text}`)
  const gmCookie = setup.setCookie
  const gmId = setup.json.user.id

  const camp = await api(base, '/api/campaigns', { method: 'POST', cookie: gmCookie, body: { name: 'Mesa E2E', requestId: 'e2e-camp-1' } })
  if (camp.status !== 201) throw new Error(`campanha ${camp.status}: ${camp.text}`)
  const campaignId = camp.json.campaign.id

  const inv = await api(base, `/api/campaigns/${campaignId}/invites`, { method: 'POST', cookie: gmCookie, body: { expiresInHours: 72, requestId: 'e2e-inv-1' } })
  if (inv.status !== 201) throw new Error(`convite ${inv.status}: ${inv.text}`)
  const inviteToken = inv.json.invite.token

  const accept = await api(base, `/api/invites/${inviteToken}/accept`, { method: 'POST', body: PLAYER })
  if (accept.status !== 201) throw new Error(`aceite ${accept.status}: ${accept.text}`)
  const playerCookie = accept.setCookie
  const playerId = accept.json.user.id

  // visitante: conta com campanha própria (não-membro) para aceite logado / negações
  const setup2 = await api(base, '/api/auth/login', { method: 'POST', body: VISITOR }).catch(() => null)
  let visitorCookie = setup2?.setCookie ?? null
  let visitorId = setup2?.json?.user?.id ?? null
  if (!visitorCookie) {
    // cria via accept de um convite descartável de outra campanha? Mais simples:
    // novo usuário por setup não é possível (setup fechado). Usa convite da própria
    // campanha mas NÃO entra: primeiro cria conta por convite efêmero de campanha
    // temporária criada pelo GM e nunca aceita... Alternativa: registra via
    // segundo convite e remove da campanha depois via API do GM.
    const inv2 = await api(base, `/api/campaigns/${campaignId}/invites`, { method: 'POST', cookie: gmCookie, body: { expiresInHours: 72, requestId: 'e2e-inv-vis' } })
    const tok2 = inv2.json?.invite?.token
    const tempCamp = await api(base, '/api/campaigns', { method: 'POST', cookie: gmCookie, body: { name: 'Mesa Temp E2E', requestId: 'e2e-camp-temp' } })
    const tempId = tempCamp.json?.campaign?.id
    const invT = tempId ? await api(base, `/api/campaigns/${tempId}/invites`, { method: 'POST', cookie: gmCookie, body: { expiresInHours: 72, requestId: 'e2e-inv-temp' } }) : null
    const tokT = invT?.json?.invite?.token
    if (tokT) {
      const acc = await api(base, `/api/invites/${tokT}/accept`, { method: 'POST', body: VISITOR })
      if (acc.status === 201) { visitorCookie = acc.setCookie; visitorId = acc.json.user.id }
    }
    void tok2
  }

  // ficheiro: ficha do jogador via template do app web (montarFichaTemplate)
  let characterId = null
  try {
    const { pathToFileURL } = await import('node:url')
    const dados = await import(pathToFileURL(join(APP_ROOT, 'web', 'src', 'ficha', 'dados.js')).href)
    const { sheet } = dados.montarFichaTemplate({ nome: 'Lira E2E', classeId: 'fighter', especieId: 'human', subespecie: '', antecedenteId: 'criminal', pericias: ['athletics', 'perception'] })
    const created = await api(base, `/api/campaigns/${campaignId}/characters`, { method: 'POST', cookie: playerCookie, body: { name: 'Lira E2E', requestId: 'e2e-char-1' } })
    if (created.status === 201) {
      characterId = created.json.character.id
      const put = await api(base, `/api/characters/${characterId}/sheet`, { method: 'PUT', cookie: playerCookie, body: { sheet, expectedUpdatedAt: created.json.character.updatedAt } })
      if (put.status !== 200) console.warn(`[e2e] PUT sheet ${put.status}: ${put.text.slice(0, 300)}`)
    } else {
      console.warn(`[e2e] criar ficha ${created.status}: ${created.text.slice(0, 300)}`)
    }
  } catch (e) {
    console.warn('[e2e] seed de ficha falhou (segue sem):', e.message)
  }

  const state = {
    baseURL: base, port, pid, dataDir,
    gm: { ...GM, id: gmId, cookie: gmCookie },
    player: { ...PLAYER, id: playerId, cookie: playerCookie },
    visitor: visitorCookie ? { ...VISITOR, id: visitorId, cookie: visitorCookie } : null,
    campaignId, campaignName: 'Mesa E2E', inviteToken, characterId,
    characterName: 'Lira E2E',
  }
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2))
  // expõe p/ teardown dentro do mesmo processo do runner
  globalThis.__E2E_STATE__ = state
  console.log(`[e2e] servidor em ${base} (pid ${pid ?? 'externo'}) data=${dataDir} campanha=${campaignId} ficha=${characterId ?? '—'}`)
  return state
}
