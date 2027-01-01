import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SecaoSessoes, rotuloUso, rotuloEntrou, tituloQuando, TX_03C } from '../src/components/sessoes.jsx'

/* ---------- helpers ---------- */
function resp(status, body, extra = {}) {
  const h = { 'content-type': 'application/json', ...extra }
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (k) => h[String(k).toLowerCase()] ?? null },
    json: async () => body,
    text: async () => (body === undefined ? '' : JSON.stringify(body)),
  }
}

function deferred() {
  let resolve, reject
  const promise = new Promise((res, rej) => { resolve = res; reject = rej })
  return { promise, resolve, reject }
}

/* Sessões com carimbos relativos a AGORA (evita depender do fuso da máquina) */
const AGORA = Date.now()
const iso = (ms) => new Date(AGORA - ms).toISOString()
const MIN = 60_000
const HORA = 3_600_000
const DIA = 86_400_000

function lista(padrao = 'B') {
  const atual = { id: 's-atual', atual: true, aparelho: 'celular', navegador: 'Chrome', sistema: 'Android', rotulo: 'Chrome · Android', criadaEm: new Date(AGORA - 1000).toISOString(), ultimoUsoEm: iso(20_000) }
  const win = { id: 's-win', atual: false, aparelho: 'computador', navegador: 'Chrome', sistema: 'Windows', rotulo: 'Chrome · Windows', criadaEm: iso(3 * DIA), ultimoUsoEm: iso(12 * MIN) }
  const iph = { id: 's-iph', atual: false, aparelho: 'celular', navegador: 'Safari', sistema: 'iOS', rotulo: 'Safari · iPhone', criadaEm: iso(4 * DIA), ultimoUsoEm: iso(14 * HORA) }
  if (padrao === 'C') return [atual]
  if (padrao === '1') return [atual, win]
  return [atual, win, iph]
}

/* servidor falso: callbacks por rota; conta chamadas */
function servidor({ sessões = lista('B'), del: delta, revoke, carregar } = {}) {
  const chamadas = []
  const estado = { sessoes: sessões.map((s) => ({ ...s })) }
  const fn = vi.fn(async (url, init = {}) => {
    const metodo = init.method || 'GET'
    chamadas.push({ metodo, url: String(url), body: init.body })
    if (metodo === 'GET' && String(url) === '/api/auth/sessions') {
      if (carregar) return carregar(estado, chamadas)
      return resp(200, { sessions: estado.sessoes, total: estado.sessoes.length })
    }
    if (metodo === 'DELETE' && String(url).startsWith('/api/auth/sessions/')) {
      const id = decodeURIComponent(String(url).slice('/api/auth/sessions/'.length))
      if (delta) return delta(id, estado, chamadas)
      estado.sessoes = estado.sessoes.filter((s) => s.id !== id)
      return resp(204, undefined)
    }
    if (metodo === 'POST' && String(url) === '/api/auth/sessions/revoke-others') {
      if (revoke) return revoke(estado, chamadas, init)
      const outras = estado.sessoes.filter((s) => !s.atual)
      estado.sessoes = estado.sessoes.filter((s) => s.atual)
      return resp(200, { revogadas: outras.length })
    }
    return resp(404, { error: 'not_found' })
  })
  vi.stubGlobal('fetch', fn)
  return { fn, chamadas, estado }
}

function bloco() {
  return document.getElementById('conta-sessoes')
}

function regiaoViva() {
  const b = bloco()
  return b.querySelector('.ms-sr[role="status"]')
}

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

/* =====================================================================
   Datas — regime único (03 §2)
   ===================================================================== */
describe('datas do bloco (03 §2)', () => {
  const base = new Date(2027, 0, 1, 12, 30, 0) // 01/01/2027 12:30 — hora local
  const agora = base.getTime()
  const at = (y, m, d, h, mi, s = 0) => new Date(y, m, d, h, mi, s).toISOString()

  it('rotuloUso: agora mesmo · há N min · há 1 h · há N h · ontem, HH:MM · dd/mm/aaaa, HH:MM', () => {
    expect(rotuloUso(new Date(agora - 30_000).toISOString(), agora)).toBe('agora mesmo')
    expect(rotuloUso(new Date(agora + 5 * MIN).toISOString(), agora)).toBe('agora mesmo') // relógio adiantado
    expect(rotuloUso(new Date(agora - 60_000).toISOString(), agora)).toBe('há 1 min') // REV36-06: 60 s exatos já é «há N min»
    expect(rotuloUso(new Date(agora - 61_000).toISOString(), agora)).toBe('há 1 min')
    expect(rotuloUso(new Date(agora - 12 * MIN).toISOString(), agora)).toBe('há 12 min')
    expect(rotuloUso(new Date(agora - 59 * MIN).toISOString(), agora)).toBe('há 59 min')
    expect(rotuloUso(new Date(agora - 61 * MIN).toISOString(), agora)).toBe('há 1 h')
    expect(rotuloUso(new Date(agora - 4 * HORA).toISOString(), agora)).toBe('há 4 h')
    expect(rotuloUso(new Date(agora - 23 * HORA).toISOString(), agora)).toBe('há 23 h')
    // ordem do regime: < 24 h vem antes de «ontem» (15 h de ontem = «há 15 h»)
    expect(rotuloUso(at(2026, 11, 31, 21, 4), agora)).toBe('há 15 h')
    expect(rotuloUso(at(2026, 11, 31, 9, 4), agora)).toBe('ontem, 09:04') // 27 h26 → dia anterior local
    expect(rotuloUso(at(2026, 11, 30, 8, 15), agora)).toBe('30/12/2026, 08:15')
  })

  it('rotuloEntrou: hoje · ontem · dd/mm/aaaa (sempre com o ano)', () => {
    expect(rotuloEntrou(at(2027, 0, 1, 9, 12), agora)).toBe('hoje')
    expect(rotuloEntrou(at(2026, 11, 31, 23, 59), agora)).toBe('ontem')
    expect(rotuloEntrou(at(2026, 11, 29, 15, 2), agora)).toBe('29/12/2026')
    expect(rotuloEntrou('lixo', agora)).toBe('')
  })

  it('tituloQuando: «dd/mm/aaaa às HH:MM»', () => {
    expect(tituloQuando(at(2026, 11, 29, 15, 2))).toBe('29/12/2026 às 15:02')
    expect(tituloQuando(at(2027, 0, 1, 9, 5))).toBe('01/01/2027 às 09:05')
  })
})

/* =====================================================================
   Estados A–I (SS-01) e SS-02
   ===================================================================== */
describe('bloco «Onde você está conectado» (C79–C88) — estados', () => {
  it('A · carregando: esqueleto role=status com aria-label, sem botão, notas TX-03/TX-03c, região viva vazia', async () => {
    const pendente = deferred()
    vi.stubGlobal('fetch', vi.fn(() => pendente.promise))
    render(<SecaoSessoes />)
    const esq = screen.getByRole('status', { name: 'Carregando onde você está conectado' })
    expect(esq).toHaveAttribute('aria-busy', 'true')
    expect(esq).toHaveTextContent('Carregando onde você está conectado…')
    expect(screen.getByText(TX_03C)).toBeInTheDocument()
    expect(screen.getByText(/O aparelho onde você está agora só sai pelo botão/)).toBeInTheDocument()
    expect(bloco().getAttribute('data-variante')).toBe('A')
    expect(bloco().querySelectorAll('button')).toHaveLength(0)
    expect(regiaoViva()).toHaveAttribute('aria-live', 'polite')
    expect(regiaoViva().textContent).toBe('')
    await act(async () => { pendente.resolve(resp(200, { sessions: lista('B'), total: 3 })) })
  })

  it('B · lista: atual com selo «Este aparelho» (sem botão), botões só nas outras, contagem na ação em massa', async () => {
    servidor({ sessões: lista('B') })
    render(<SecaoSessoes />)
    await screen.findByRole('heading', { level: 2, name: 'Onde você está conectado' })
    await screen.findByRole('list', { name: 'Aparelhos conectados' })
    const itens = bloco().querySelectorAll('.ses-linha')
    expect(itens).toHaveLength(3)
    expect(itens[0]).toHaveClass('ses-linha--atual')
    expect(itens[0].querySelector('.ses-selo')).toHaveTextContent('Este aparelho')
    expect(itens[0].querySelector('.ms-sr')).toHaveTextContent('(onde você está agora)')
    expect(itens[0].querySelector('button')).toBeNull()
    expect(itens[0].querySelector('.ses-linha__nota')).toHaveTextContent('Para sair aqui, use Sair logo abaixo.')
    expect(Array.from(itens).map((li) => li.querySelector('button')?.getAttribute('aria-label')).filter(Boolean)).toEqual([
      'Sair deste aparelho — Chrome · Windows',
      'Sair deste aparelho — Safari · iPhone',
    ])
    // ordem de Tab = ordem do DOM: linhas (outras) → ação em massa
    expect(botoesEmOrdem()).toEqual(['Sair deste aparelho — Chrome · Windows', 'Sair deste aparelho — Safari · iPhone', 'Sair dos outros aparelhos (2)'])
    // metadados com <time datetime> ISO + title
    const times = itens[0].querySelectorAll('time')
    expect(times).toHaveLength(2)
    expect(times[0]).toHaveAttribute('datetime', lista('B')[0].ultimoUsoEm)
    expect(times[0].getAttribute('title')).toMatch(/^\d\d\/\d\d\/\d{4} às \d\d:\d\d$/)
    expect(times[1]).toHaveTextContent('hoje')
    expect(times[0]).toHaveTextContent('agora mesmo')
    // sem disabled nativo; sem destrutivo; sem dialog/aria-modal
    expect(bloco().querySelectorAll('button[disabled]')).toHaveLength(0)
    expect(bloco().querySelectorAll('[class*="destrutivo"]')).toHaveLength(0)
    expect(bloco().querySelectorAll('dialog,[aria-modal]')).toHaveLength(0)
    expect(screen.getByText(TX_03C)).toBeInTheDocument()
    expect(bloco().getAttribute('data-variante')).toBe('B')
  })

  it('B/1 outro · botão em massa sem contagem', async () => {
    servidor({ sessões: lista('1') })
    render(<SecaoSessoes />)
    await screen.findByRole('list', { name: 'Aparelhos conectados' })
    expect(screen.getByRole('button', { name: 'Sair dos outros aparelhos' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /\(1\)/ })).toBeNull()
  })

  it('C · só este aparelho: frase do vazio no lugar do botão, sem ação em massa, notas continuam', async () => {
    servidor({ sessões: lista('C') })
    render(<SecaoSessoes />)
    await screen.findByText('Você só está conectado neste aparelho.')
    expect(bloco().getAttribute('data-variante')).toBe('C')
    expect(screen.queryByRole('button', { name: /Sair dos outros aparelhos/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /Sair deste aparelho/ })).toBeNull()
    expect(screen.getByText(TX_03C)).toBeInTheDocument()
    expect(screen.getByText(/O aparelho onde você está agora só sai pelo botão/)).toBeInTheDocument()
  })

  it('D · erro de carga 5xx: alerta role=alert + [Tentar de novo] que refaz SÓ o GET; notas continuam', async () => {
    let n = 0
    const s = servidor({
      carregar: (estado) => { n += 1; return n === 1 ? resp(500, { error: 'internal_error' }) : resp(200, { sessions: estado.sessoes, total: estado.sessoes.length }) },
    })
    render(<SecaoSessoes />)
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Não consegui ver seus aparelhos')
    expect(alerta).toHaveTextContent('Nada mudou. Tente de novo em instantes.')
    expect(bloco().getAttribute('data-variante')).toBe('D')
    expect(screen.getByText(TX_03C)).toBeInTheDocument()
    expect(regiaoViva().textContent).toBe('')
    // REV36-02: o foco vai para [Tentar de novo] do alerta
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Tentar de novo' })))
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await screen.findByRole('list', { name: 'Aparelhos conectados' })
    const gets = s.chamadas.filter((c) => c.metodo === 'GET')
    expect(gets).toHaveLength(2)
    expect(s.chamadas.every((c) => c.url === '/api/auth/sessions')).toBe(true)
  })

  it('D · erro de carga offline (fetch rejeita): «Sem conexão» + texto exato', async () => {
    let n = 0
    const s = servidor({
      carregar: (estado) => {
        n += 1
        if (n === 1) throw new TypeError('Failed to fetch')
        return resp(200, { sessions: estado.sessoes, total: estado.sessoes.length })
      },
    })
    render(<SecaoSessoes />)
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Sem conexão')
    expect(alerta).toHaveTextContent('Ver os aparelhos conectados precisa de conexão. Nada mudou.')
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument()
    expect(s.fn).toHaveBeenCalled()
  })

  it('401 no GET (FIX-R3(B)): o bloco some e NÃO dispara o logout global', async () => {
    const evento = vi.fn()
    window.addEventListener('mestral:nao-autorizado', evento)
    const s = servidor({ carregar: () => resp(401, { error: 'unauthorized' }) })
    render(<SecaoSessoes />)
    await waitFor(() => expect(s.fn).toHaveBeenCalled())
    await waitFor(() => expect(bloco()).toBeNull())
    expect(screen.queryByRole('alert')).toBeNull()
    expect(evento).not.toHaveBeenCalled()
    window.removeEventListener('mestral:nao-autorizado', evento)
  })

  it('401 no GET da revalidação de foco (FIX-R3(B)): o bloco some sem disparar o logout global', async () => {
    const evento = vi.fn()
    window.addEventListener('mestral:nao-autorizado', evento)
    let n = 0
    const s = servidor({ carregar: () => (++n === 1 ? resp(200, { sessions: lista('C'), total: 1 }) : resp(401, { error: 'unauthorized' })) })
    render(<SecaoSessoes />)
    await waitFor(() => expect(bloco()).not.toBeNull())
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await waitFor(() => expect(bloco()).toBeNull())
    expect(s.fn.mock.calls.length).toBeGreaterThanOrEqual(2)
    expect(evento).not.toHaveBeenCalled()
    window.removeEventListener('mestral:nao-autorizado', evento)
  })

  it('TX-03c presente em todos os estados (A, B, C, D, F, SS-02)', async () => {
    // B e F e SS-02 pelas outras sondas; aqui uma passada rápida por A/C/D
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    const a = render(<SecaoSessoes />)
    expect(screen.getAllByText(TX_03C).length).toBeGreaterThanOrEqual(1)
    a.unmount()
    vi.unstubAllGlobals()
    servidor({ sessões: lista('C') })
    const c = render(<SecaoSessoes />)
    await screen.findByText('Você só está conectado neste aparelho.')
    expect(screen.getByText(TX_03C)).toBeInTheDocument()
    c.unmount()
    vi.unstubAllGlobals()
    servidor({ carregar: () => resp(500, { error: 'internal_error' }) })
    render(<SecaoSessoes />)
    await screen.findByRole('alert')
    expect(screen.getByText(TX_03C)).toBeInTheDocument()
  })

  it('sem termos proibidos na tela («sessão», «token», «IP», «user agent», UA bruto)', async () => {
    servidor({ sessões: lista('B') })
    render(<SecaoSessoes />)
    await screen.findByRole('list', { name: 'Aparelhos conectados' })
    const texto = bloco().textContent
    expect(texto).not.toMatch(/sess[ãa]o/i)
    expect(texto).not.toMatch(/\btoken\b/i)
    expect(texto).not.toMatch(/\bIP\b/)
    expect(texto).not.toMatch(/user.?agent/i)
    expect(texto).not.toMatch(/mozilla/i)
    expect(texto).not.toMatch(/localiza/i)
    expect(texto).not.toMatch(/expira/i)
  })
})

function botoesEmOrdem() {
  return Array.from(bloco().querySelectorAll('button')).map((b) => b.getAttribute('aria-label') || b.textContent)
}

/* =====================================================================
   Revogar uma linha / revogar as outras / erros / 429
   ===================================================================== */
describe('revogar (DELETE /api/auth/sessions/:id)', () => {
  it('E · mostra «Saindo…» com aria-disabled + aria-busy (sem disabled), foco fica; sucesso: linha some, anúncio, foco no próximo botão, GET recarrega', async () => {
    const pendente = deferred()
    let nGet = 0
    const s = servidor({
      sessões: lista('B'),
      del: (id, estado) => { estado.sessoes = estado.sessoes.filter((x) => x.id !== id); return pendente.promise },
      carregar: (estado) => { nGet += 1; return nGet === 1 ? resp(200, { sessions: estado.sessoes.map((x) => ({ ...x })), total: estado.sessoes.length }) : resp(200, { sessions: estado.sessoes.map((x) => ({ ...x })), total: estado.sessoes.length }) },
    })
    render(<SecaoSessoes />)
    const btn = await screen.findByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })
    const user = userEvent.setup()
    await user.click(btn)
    await waitFor(() => expect(btn).toHaveAttribute('aria-busy', 'true'))
    expect(btn).toHaveAttribute('aria-disabled', 'true')
    expect(btn).not.toHaveAttribute('disabled')
    expect(btn).toHaveTextContent('Saindo…')
    expect(btn.closest('li')).toHaveClass('ses-linha--saindo')
    expect(document.activeElement).toBe(btn)
    // guarda: clique repetido com aria-disabled não dispara outro DELETE
    await user.click(btn)
    expect(s.chamadas.filter((c) => c.metodo === 'DELETE')).toHaveLength(1)
    // o GET inicial (da primeira lista) foi com a lista cheia → o 1º carregar devolve as 3
    expect(s.chamadas[0]).toMatchObject({ metodo: 'GET', url: '/api/auth/sessions' })
    await act(async () => { pendente.resolve(resp(204, undefined)) })
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })).toBeNull())
    expect(regiaoViva()).toHaveTextContent('Você saiu de Chrome · Windows. Esse aparelho vai precisar entrar de novo.')
    const proximo = screen.getByRole('button', { name: 'Sair deste aparelho — Safari · iPhone' })
    await waitFor(() => expect(document.activeElement).toBe(proximo))
    // 1 outro restante → massa sem contagem
    await waitFor(() => expect(screen.getByRole('button', { name: 'Sair dos outros aparelhos' })).toBeInTheDocument())
    // GET silencioso de recarga depois do DELETE
    await waitFor(() => expect(s.chamadas.filter((c) => c.metodo === 'GET').length).toBeGreaterThanOrEqual(2))
    expect(s.chamadas.filter((c) => c.metodo === 'GET').at(-1).url).toBe('/api/auth/sessions')
  })

  it('E · última outra linha removida → foco no h2 do bloco + estado C', async () => {
    servidor({ sessões: lista('1') })
    render(<SecaoSessoes />)
    const btn = await screen.findByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })
    const user = userEvent.setup()
    await user.click(btn)
    await screen.findByText('Você só está conectado neste aparelho.')
    const h2 = screen.getByRole('heading', { level: 2, name: 'Onde você está conectado' })
    await waitFor(() => expect(document.activeElement).toBe(h2))
    expect(h2).toHaveAttribute('tabindex', '-1')
    expect(bloco().getAttribute('data-variante')).toBe('C')
  })

  it('H · 404 (já não estava): sucesso com anúncio próprio e linha removida', async () => {
    servidor({ sessões: lista('1'), del: (id, estado) => { estado.sessoes = estado.sessoes.filter((x) => x.id !== id); return resp(404, { error: 'not_found' }) } })
    render(<SecaoSessoes />)
    const btn = await screen.findByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })
    const user = userEvent.setup()
    await user.click(btn)
    await waitFor(() => expect(regiaoViva()).toHaveTextContent('Esse aparelho já não estava conectado. A lista foi atualizada.'))
    expect(screen.queryByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('409 current_session: alerta «Esse é o aparelho onde você está» / «Para sair aqui, use Sair.», a linha não some, refaz o GET', async () => {
    const s = servidor({ sessões: lista('1'), del: () => resp(409, { error: 'current_session' }) })
    render(<SecaoSessoes />)
    const btn = await screen.findByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })
    const user = userEvent.setup()
    await user.click(btn)
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Esse é o aparelho onde você está')
    expect(alerta).toHaveTextContent('Para sair aqui, use Sair.')
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })).toBeInTheDocument()
    await waitFor(() => expect(s.chamadas.filter((c) => c.metodo === 'GET').length).toBeGreaterThanOrEqual(2))
  })

  it('500 no DELETE: alerta «Não consegui desconectar o aparelho» / «Nada mudou. Tente de novo.» e [Tentar de novo] repete o MESMO DELETE', async () => {
    let n = 0
    const s = servidor({
      sessões: lista('1'),
      del: (id, estado) => {
        n += 1
        if (n === 1) return resp(500, { error: 'internal_error' })
        estado.sessoes = estado.sessoes.filter((x) => x.id !== id)
        return resp(204, undefined)
      },
    })
    render(<SecaoSessoes />)
    const btn = await screen.findByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })
    const user = userEvent.setup()
    await user.click(btn)
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Não consegui desconectar o aparelho')
    expect(alerta).toHaveTextContent('Nada mudou. Tente de novo.')
    expect(btn).toBeInTheDocument() // a lista não mudou
    // REV36-02: foco no [Tentar de novo] do alerta inline
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Tentar de novo' })))
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await screen.findByText('Você só está conectado neste aparelho.')
    const deletes = s.chamadas.filter((c) => c.metodo === 'DELETE')
    expect(deletes).toHaveLength(2)
    expect(deletes[0].url).toBe('/api/auth/sessions/s-win')
    expect(deletes[1].url).toBe('/api/auth/sessions/s-win')
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('offline no DELETE: «Sem conexão» / «Nada mudou — os aparelhos continuam conectados.»', async () => {
    servidor({ sessões: lista('1'), del: () => { throw new TypeError('Failed to fetch') } })
    render(<SecaoSessoes />)
    const btn = await screen.findByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })
    const user = userEvent.setup()
    await user.click(btn)
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Sem conexão')
    expect(alerta).toHaveTextContent('Nada mudou — os aparelhos continuam conectados.')
    expect(btn).toBeInTheDocument()
  })

  it('429 (Retry-After 2): anúncio UMA vez na região viva, contagem visível NÃO-live desce 1×/s, botão aria-disabled (sem disabled), foco fica, reabilita ao zerar sem recarregar', async () => {
    const s = servidor({ sessões: lista('1'), del: () => resp(429, { error: 'too_many_requests' }, { 'retry-after': '2' }) })
    render(<SecaoSessoes />)
    const btn = await screen.findByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })
    const user = userEvent.setup()
    await user.click(btn)
    await waitFor(() => expect(screen.getByText(/Muitas tentativas\. Aguarde 2 s e tente de novo\./)).toBeInTheDocument())
    const espera = bloco().querySelector('.ses-espera')
    expect(espera).not.toBeNull()
    expect(espera.getAttribute('role')).toBeNull()
    expect(espera.getAttribute('aria-live')).toBeNull()
    expect(espera.querySelector('.ms-alerta__texto span[aria-hidden="true"]').textContent).toBe('2')
    expect(regiaoViva()).toHaveTextContent('Muitas tentativas. Aguarde 2 s e tente de novo.')
    expect(btn).toHaveAttribute('aria-disabled', 'true')
    expect(btn).not.toHaveAttribute('disabled')
    expect(document.activeElement).toBe(btn)
    // observa mutações da região viva: a contagem não pode reanunciar
    const obs = new MutationObserver(() => {})
    obs.observe(regiaoViva(), { childList: true, characterData: true, subtree: true })
    const del1 = s.chamadas.filter((c) => c.metodo === 'DELETE').length
    // durante a espera o clique não dispara nada — nem por evento direto no DOM (guarda do onClick)
    act(() => { fireEvent.click(btn) })
    await user.click(btn)
    expect(s.chamadas.filter((c) => c.metodo === 'DELETE').length).toBe(del1)
    await waitFor(() => expect(bloco().querySelector('.ses-espera')?.textContent).toMatch(/Aguarde 1 s/), { timeout: 2500 })
    expect(regiaoViva()).toHaveTextContent('Muitas tentativas. Aguarde 2 s e tente de novo.')
    await waitFor(() => expect(bloco().querySelector('.ses-espera')).toBeNull(), { timeout: 2500 })
    expect(btn).not.toHaveAttribute('aria-disabled')
    expect(regiaoViva().textContent).toBe('Muitas tentativas. Aguarde 2 s e tente de novo.')
    obs.disconnect()
  })
})

describe('«Sair dos outros aparelhos» (SS-02 · C85)', () => {
  it('abrir: grupo role=group, [Cancelar] focado, TX-12b + TX-13 com 2 outros, gatilho some; Esc fecha e devolve o foco ao gatilho', async () => {
    servidor({ sessões: lista('B') })
    render(<SecaoSessoes />)
    const gatilho = await screen.findByRole('button', { name: 'Sair dos outros aparelhos (2)' })
    const user = userEvent.setup()
    await user.click(gatilho)
    const grupo = screen.getByRole('group', { name: 'Confirmar saída dos outros aparelhos' })
    expect(grupo).toHaveAttribute('aria-describedby', 'ses-conf-corpo')
    expect(grupo).toHaveTextContent('Sair dos outros aparelhos?')
    expect(grupo).toHaveTextContent('Você continua conectado neste aparelho. Os 2 outros aparelhos vão precisar entrar de novo.')
    expect(grupo).toHaveTextContent('Se algum deles tiver coisa ainda não enviada na mesa, isso se perde.')
    const cancelar = screen.getByRole('button', { name: 'Cancelar' })
    await waitFor(() => expect(document.activeElement).toBe(cancelar))
    expect(screen.getByRole('button', { name: 'Sair dos outros aparelhos (2)', exact: true })).toBeInTheDocument() // o confirmar dentro do grupo
    expect(screen.queryByRole('button', { name: 'Sair dos outros aparelhos (2)' })).not.toBeNull()
    expect(bloco().querySelector('.ses-em-massa')).toBeNull()
    // os dois botões do grupo são secundários 48 (nunca destrutivo)
    for (const b of grupo.querySelectorAll('button')) {
      expect(b.className).toContain('ms-btn--secundario')
      expect(b.className).toContain('ms-btn--48')
    }
    fireEvent.keyDown(grupo, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('group', { name: 'Confirmar saída dos outros aparelhos' })).toBeNull())
    const deVolta = screen.getByRole('button', { name: 'Sair dos outros aparelhos (2)' })
    await waitFor(() => expect(document.activeElement).toBe(deVolta))
  })

  it('abrir com 1 outro: TX-12a (com o rótulo entre parênteses), sem TX-13, botão «Sair do aparelho»', async () => {
    servidor({ sessões: lista('1') })
    render(<SecaoSessoes />)
    const gatilho = await screen.findByRole('button', { name: 'Sair dos outros aparelhos' })
    const user = userEvent.setup()
    await user.click(gatilho)
    const grupo = screen.getByRole('group', { name: 'Confirmar saída dos outros aparelhos' })
    expect(grupo).toHaveTextContent('Você continua conectado neste aparelho. O outro aparelho (Chrome · Windows) vai precisar entrar de novo.')
    expect(grupo).not.toHaveTextContent('Se algum deles tiver coisa ainda não enviada na mesa')
    expect(screen.getByRole('button', { name: 'Sair do aparelho' })).toBeInTheDocument()
  })

  it('confirmar: POST /revoke-others com corpo {} · ocupado = «Saindo…» aria-disabled+aria-busy (sem disabled) · sucesso: estado C, anúncio, foco no h2, GET recarrega', async () => {
    const pendente = deferred()
    let nGet = 0
    const s = servidor({
      sessões: lista('1'),
      revoke: (estado) => { estado.sessoes = estado.sessoes.filter((x) => x.atual); return pendente.promise },
      carregar: (estado) => { nGet += 1; return resp(200, { sessions: estado.sessoes.map((x) => ({ ...x })), total: estado.sessoes.length }) },
    })
    render(<SecaoSessoes />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Sair dos outros aparelhos' }))
    const confirmar = screen.getByRole('button', { name: 'Sair do aparelho' })
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancelar' })))
    await user.click(confirmar)
    await waitFor(() => expect(confirmar).toHaveAttribute('aria-busy', 'true'))
    expect(confirmar).toHaveAttribute('aria-disabled', 'true')
    expect(confirmar).not.toHaveAttribute('disabled')
    expect(confirmar).toHaveTextContent('Saindo…')
    const cancelar = screen.getByRole('button', { name: 'Cancelar' })
    expect(cancelar).toHaveAttribute('aria-disabled', 'true')
    expect(cancelar).not.toHaveAttribute('disabled')
    expect(document.activeElement).toBe(confirmar)
    const post = s.chamadas.find((c) => c.metodo === 'POST')
    expect(post.url).toBe('/api/auth/sessions/revoke-others')
    expect(post.body).toBe('{}')
    await act(async () => { pendente.resolve(resp(200, { revogadas: 1 })) })
    await screen.findByText('Você só está conectado neste aparelho.')
    expect(regiaoViva()).toHaveTextContent('Você saiu do outro aparelho. Esse aparelho vai precisar entrar de novo.')
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('heading', { level: 2, name: 'Onde você está conectado' })))
    await waitFor(() => expect(s.chamadas.filter((c) => c.metodo === 'GET').length).toBeGreaterThanOrEqual(2))
    expect(screen.queryByRole('group', { name: 'Confirmar saída dos outros aparelhos' })).toBeNull()
  })

  it('revogadas: 0 → anúncio «Não havia outros aparelhos conectados.» (sem erro)', async () => {
    servidor({ sessões: lista('1'), revoke: (estado) => { estado.sessoes = estado.sessoes.filter((x) => x.atual); return resp(200, { revogadas: 0 }) } })
    render(<SecaoSessoes />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Sair dos outros aparelhos' }))
    await user.click(screen.getByRole('button', { name: 'Sair do aparelho' }))
    await waitFor(() => expect(regiaoViva()).toHaveTextContent('Não havia outros aparelhos conectados.'))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByText('Você só está conectado neste aparelho.')).toBeInTheDocument()
  })

  it('revogadas: 2 → anúncio «Você saiu dos 2 outros aparelhos. Eles vão precisar entrar de novo.»', async () => {
    servidor({ sessões: lista('B') })
    render(<SecaoSessoes />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Sair dos outros aparelhos (2)' }))
    await user.click(screen.getByRole('button', { name: 'Sair dos outros aparelhos (2)' }))
    await waitFor(() => expect(regiaoViva()).toHaveTextContent('Você saiu dos 2 outros aparelhos. Eles vão precisar entrar de novo.'))
  })

  it('500 no POST: alerta TX-16 acima do grupo, grupo continua aberto; [Tentar de novo] repete o POST', async () => {
    let n = 0
    const s = servidor({
      sessões: lista('B'),
      revoke: (estado) => {
        n += 1
        if (n === 1) return resp(500, { error: 'internal_error' })
        estado.sessoes = estado.sessoes.filter((x) => x.atual)
        return resp(200, { revogadas: 2 })
      },
    })
    render(<SecaoSessoes />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Sair dos outros aparelhos (2)' }))
    await user.click(screen.getByRole('button', { name: 'Sair dos outros aparelhos (2)' }))
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Não consegui desconectar os aparelhos')
    expect(alerta).toHaveTextContent('Nada mudou — eles continuam conectados. Tente de novo.')
    // REV36-02: foco no [Tentar de novo] do alerta inline do POST
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Tentar de novo' })))
    expect(screen.getByRole('group', { name: 'Confirmar saída dos outros aparelhos' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Sair dos outros aparelhos (2)' })).toHaveLength(1) // o confirmar do grupo
    await user.click(screen.getByRole('button', { name: 'Tentar de novo' }))
    await screen.findByText('Você só está conectado neste aparelho.')
    expect(s.chamadas.filter((c) => c.metodo === 'POST')).toHaveLength(2)
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('offline no POST: «Sem conexão» / «Nada mudou — os aparelhos continuam conectados.» e o grupo fica aberto', async () => {
    servidor({ sessões: lista('B'), revoke: () => { throw new TypeError('Failed to fetch') } })
    render(<SecaoSessoes />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Sair dos outros aparelhos (2)' }))
    await user.click(screen.getByRole('button', { name: 'Sair dos outros aparelhos (2)' }))
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Sem conexão')
    expect(alerta).toHaveTextContent('Nada mudou — os aparelhos continuam conectados.')
    expect(screen.getByRole('group', { name: 'Confirmar saída dos outros aparelhos' })).toBeInTheDocument()
  })

  it('429 no POST: anúncio único + contagem não-live; grupo continua aberto com botões aria-disabled', async () => {
    servidor({ sessões: lista('B'), revoke: () => resp(429, { error: 'too_many_requests' }, { 'retry-after': '3' }) })
    render(<SecaoSessoes />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Sair dos outros aparelhos (2)' }))
    await user.click(screen.getByRole('button', { name: 'Sair dos outros aparelhos (2)' }))
    await waitFor(() => expect(regiaoViva()).toHaveTextContent('Muitas tentativas. Aguarde 3 s e tente de novo.'))
    expect(bloco().querySelector('.ses-espera')).not.toBeNull()
    expect(bloco().querySelector('.ses-espera').getAttribute('role')).toBeNull()
    const confirmar = screen.getByRole('button', { name: 'Sair dos outros aparelhos (2)' })
    expect(confirmar).toHaveAttribute('aria-disabled', 'true')
    expect(confirmar).not.toHaveAttribute('disabled')
    expect(screen.getByRole('group', { name: 'Confirmar saída dos outros aparelhos' })).toBeInTheDocument()
    // Cancelar segue clicável (só fica aria-disabled enquanto revogando)
    expect(screen.getByRole('button', { name: 'Cancelar' })).not.toHaveAttribute('aria-disabled')
  })
})

/* =====================================================================
   REV36-01 / REV36-03 / REV36-04 — foco na volta, rótulo desconhecido, 204 idempotente
   ===================================================================== */
function comVisibilidade(valor) {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => valor })
}

describe('REV36-01 · voltar o foco (visibilitychange / focus) refaz GET /api/auth/sessions', () => {
  afterEach(() => {
    try { Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' }) } catch { /* ignora */ }
  })

  it('visível → GET com throttle 30 s; anúncio 03 §7 só quando o total muda; oculta não dispara; focus também refaz', async () => {
    let agora = 9_000_000
    vi.spyOn(Date, 'now').mockImplementation(() => agora)
    let nGet = 0
    servidor({
      sessões: lista('B'),
      carregar: (estado) => {
        nGet += 1
        if (nGet === 1) return resp(200, { sessions: estado.sessoes.map((x) => ({ ...x })), total: 3 })
        if (nGet === 2) {
          estado.sessoes = estado.sessoes.slice(0, 2)
          return resp(200, { sessions: estado.sessoes.map((x) => ({ ...x })), total: 2 })
        }
        estado.sessoes = estado.sessoes.slice(0, 1)
        return resp(200, { sessions: estado.sessoes.map((x) => ({ ...x })), total: 1 })
      },
    })
    render(<SecaoSessoes />)
    await screen.findByRole('list', { name: 'Aparelhos conectados' })
    expect(bloco().querySelectorAll('.ses-linha')).toHaveLength(3)
    expect(regiaoViva().textContent).toBe('')
    expect(nGet).toBe(1)

    // aba oculta NÃO refaz o GET
    comVisibilidade('hidden')
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await new Promise((r) => setTimeout(r, 20))
    expect(nGet).toBe(1)

    // visível → GET #2 (3 → 2 linhas) + anúncio com o total novo
    comVisibilidade('visible')
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await waitFor(() => expect(nGet).toBe(2))
    await waitFor(() => expect(bloco().querySelectorAll('.ses-linha')).toHaveLength(2))
    await waitFor(() => expect(regiaoViva()).toHaveTextContent('A lista foi atualizada: 2 aparelhos conectados.'))

    // dentro dos 30 s não repete — nem por visibilitychange, nem por focus
    agora += 10_000
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await new Promise((r) => setTimeout(r, 20))
    expect(nGet).toBe(2)

    // depois de 30 s o focus refaz (2 → 1) e o anúncio vai ao singular
    agora += 31_000
    await act(async () => { window.dispatchEvent(new Event('focus')) })
    await waitFor(() => expect(nGet).toBe(3))
    await waitFor(() => expect(regiaoViva()).toHaveTextContent('A lista foi atualizada: 1 aparelho conectado.'))
    await waitFor(() => expect(bloco().querySelectorAll('.ses-linha')).toHaveLength(1))
  })

  it('falha no GET do foco é silenciosa (sem esqueleto, sem alerta, lista intacta); em D não chama GET', async () => {
    let agora = 12_000_000
    vi.spyOn(Date, 'now').mockImplementation(() => agora)
    let nGet = 0
    servidor({
      sessões: lista('B'),
      carregar: (estado) => {
        nGet += 1
        if (nGet === 1) return resp(200, { sessions: estado.sessoes.map((x) => ({ ...x })), total: 3 })
        throw new TypeError('Failed to fetch')
      },
    })
    render(<SecaoSessoes />)
    await screen.findByRole('list', { name: 'Aparelhos conectados' })
    comVisibilidade('visible')
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await waitFor(() => expect(nGet).toBe(2))
    await new Promise((r) => setTimeout(r, 20))
    expect(bloco().getAttribute('data-variante')).toBe('B')
    expect(screen.queryByRole('alert')).toBeNull()
    expect(bloco().querySelector('.ses-esqueleto')).toBeNull()
    expect(regiaoViva().textContent).toBe('')
    expect(bloco().querySelectorAll('.ses-linha')).toHaveLength(3)
  })

  it('estado D (erro de carga): voltar o foco não dispara GET', async () => {
    let agora = 15_000_000
    vi.spyOn(Date, 'now').mockImplementation(() => agora)
    let nGet = 0
    servidor({ carregar: () => { nGet += 1; return resp(500, { error: 'internal_error' }) } })
    render(<SecaoSessoes />)
    await screen.findByRole('alert')
    comVisibilidade('visible')
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')) })
    await new Promise((r) => setTimeout(r, 20))
    expect(nGet).toBe(1)
    expect(bloco().getAttribute('data-variante')).toBe('D')
  })
})

describe('REV36-03 / REV36-04 · anúncio de saída', () => {
  it('REV36-03 · rótulo «Aparelho desconhecido» (servidor real) usa o texto de fallback de 03 §7', async () => {
    const atual = lista('C')[0]
    const desconhecido = { id: 's-desc', atual: false, aparelho: 'desconhecido', navegador: null, sistema: null, rotulo: 'Aparelho desconhecido', criadaEm: iso(2 * DIA), ultimoUsoEm: iso(10 * MIN) }
    servidor({ sessões: [atual, desconhecido] })
    render(<SecaoSessoes />)
    const btn = await screen.findByRole('button', { name: 'Sair deste aparelho — Aparelho desconhecido' })
    const user = userEvent.setup()
    await user.click(btn)
    await waitFor(() => expect(regiaoViva()).toHaveTextContent('Você saiu do aparelho que não sabemos qual. Ele vai precisar entrar de novo.'))
    expect(regiaoViva().textContent).not.toContain('Você saiu de Aparelho desconhecido')
  })

  it('REV36-03 · rótulo conhecido continua «Você saiu de {rotulo}. …»', async () => {
    servidor({ sessões: lista('1') })
    render(<SecaoSessoes />)
    const btn = await screen.findByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })
    const user = userEvent.setup()
    await user.click(btn)
    await waitFor(() => expect(regiaoViva()).toHaveTextContent('Você saiu de Chrome · Windows. Esse aparelho vai precisar entrar de novo.'))
  })

  it('REV36-04 · 204 idempotente (linha já revogada, SES-39) é sucesso normal; o anúncio «já não estava» fica no 404', async () => {
    const s = servidor({
      sessões: lista('1'),
      del: (id, estado) => { estado.sessoes = estado.sessoes.filter((x) => x.id !== id); return resp(204, undefined) },
    })
    render(<SecaoSessoes />)
    const btn = await screen.findByRole('button', { name: 'Sair deste aparelho — Chrome · Windows' })
    const user = userEvent.setup()
    await user.click(btn)
    await waitFor(() => expect(regiaoViva()).toHaveTextContent('Você saiu de Chrome · Windows. Esse aparelho vai precisar entrar de novo.'))
    expect(screen.queryByRole('alert')).toBeNull()
    expect(bloco().querySelectorAll('.ses-linha')).toHaveLength(1)
    expect(s.chamadas.filter((c) => c.metodo === 'DELETE')).toHaveLength(1)
  })
})
