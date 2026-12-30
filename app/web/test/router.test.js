import { describe, it, expect } from 'vitest'
import { casarRota, checarAcesso, eventosVisiveis, ROTAS } from '../src/router.js'

const ctxGm = { setupRequired: false, user: { id: 'u-gm', name: 'Mestre' }, campanhas: [{ id: 'c1', role: 'gm' }] }
const ctxPlayer = { setupRequired: false, user: { id: 'u-rafa', name: 'Rafa' }, campanhas: [{ id: 'c1', role: 'player' }] }
const ctxAnon = { setupRequired: false, user: null, campanhas: [] }

function rota(path) {
  const u = new URL(path, 'http://localhost')
  return casarRota(u.pathname, u.search)
}

describe('casarRota — as 36 rotas do protótipo + as 3 públicas de documentos + 404', () => {
  const esperado = [
    ['/', 'raiz'], ['/primeiro-acesso', 'primeiro-acesso'], ['/entrar', 'entrar'], ['/redefinir-senha', 'redefinir-senha'],
    ['/convite/abc', 'convite'], ['/convite/abc/aceitar', 'convite-aceitar'], ['/licenca', 'licenca'],
    ['/privacidade', 'privacidade'], ['/termos', 'termos'], ['/documentos', 'documentos'],
    ['/campanhas', 'campanhas'], ['/campanhas/importar', 'importar'],
    ['/c/c1/mesa', 'campanha-shell'], ['/c/c1/ficha', 'campanha-shell'], ['/c/c1/ficha/novo', 'campanha-shell'],
    ['/c/c1/ficha/f1', 'campanha-shell'], ['/c/c1/ficha/f1/editar', 'campanha-shell'], ['/c/c1/combate', 'campanha-shell'],
    ['/c/c1/combate/iniciar', 'campanha-shell'], ['/c/c1/caderno', 'campanha-shell'], ['/c/c1/caderno/notas/nova', 'campanha-shell'],
    ['/c/c1/caderno/notas/n1/editar', 'campanha-shell'], ['/c/c1/caderno/notas/n1', 'campanha-shell'],
    ['/c/c1/caderno/sessoes', 'campanha-shell'], ['/c/c1/caderno/sessoes/nova', 'campanha-shell'],
    ['/c/c1/caderno/sessoes/s1/editar', 'campanha-shell'], ['/c/c1/caderno/sessoes/s1', 'campanha-shell'],
    ['/c/c1/biblioteca', 'campanha-shell'], ['/c/c1/biblioteca/catalogo/monsters/goblin', 'campanha-shell'],
    ['/c/c1/biblioteca/npcs-da-mesa', 'campanha-shell'], ['/c/c1/biblioteca/npcs-da-mesa/n1', 'campanha-shell'],
    ['/c/c1/biblioteca/minha', 'campanha-shell'], ['/c/c1/biblioteca/minha/novo', 'campanha-shell'],
    ['/c/c1/biblioteca/minha/n1/editar', 'campanha-shell'], ['/c/c1/biblioteca/minha/n1', 'campanha-shell'],
    ['/c/c1/campanha', 'campanha-shell'], ['/c/c1/campanha/convites', 'campanha-shell'],
    ['/c/c1/campanha/ajustes', 'campanha-shell'], ['/c/c1/ajuda', 'campanha-shell'],
  ]
  it('reconhece as 36 rotas + privacidade, termos e documentos', () => {
    expect(ROTAS.length).toBe(39)
    for (const [path, nome] of esperado) expect(casarRota(new URL(path, 'http://x').pathname).nome, path).toBe(nome)
  })
  it('rota desconhecida cai em 404', () => {
    for (const p of ['/nao-existe', '/c/x/inexistente', '/convite', '/c/só/dois']) {
      expect(casarRota(new URL(p, 'http://x').pathname).nome, p).toBe('nao-encontrada')
    }
  })
  it('decompõe os parâmetros da campanha', () => {
    const r = rota('/c/c1/ficha/f1/editar')
    expect(r.cid).toBe('c1')
    expect(r.aba).toBe('ficha')
    expect(r.sub).toBe('f1')
    expect(r.sub2).toBe('editar')
    const n = rota('/c/c1/caderno/sessoes/s1')
    expect([n.aba, n.sub, n.sub2]).toEqual(['caderno', 'sessoes', 's1'])
  })
  it('lê a query string (voltar, motivo, token)', () => {
    expect(rota('/entrar?motivo=sessao&voltar=%2Fc%2Fc1%2Fmesa').query).toEqual({ motivo: 'sessao', voltar: '/c/c1/mesa' })
  })
})

describe('checarAcesso — guards por papel (nenhum controle do GM visível a jogador)', () => {
  it('raiz redireciona conforme o estado', () => {
    expect(checarAcesso(rota('/'), { setupRequired: true, user: null }).para).toBe('/primeiro-acesso')
    expect(checarAcesso(rota('/'), ctxAnon).para).toBe('/entrar')
    expect(checarAcesso(rota('/'), ctxGm).para).toBe('/campanhas')
  })
  it('primeiro acesso fechado depois do setup', () => {
    const r = checarAcesso(rota('/primeiro-acesso'), ctxGm)
    expect(r.para).toMatch(/^\/entrar\?motivo=configurada/)
  })
  it('rotas públicas não pedem sessão', () => {
    for (const p of ['/entrar', '/redefinir-senha', '/licenca', '/privacidade', '/termos', '/documentos', '/convite/tok', '/convite/tok/aceitar']) {
      expect(checarAcesso(rota(p), ctxAnon), p).toBeNull()
    }
  })
  it('visitante sem sessão em rota interna volta para /entrar com voltar=', () => {
    const r = checarAcesso(rota('/c/c1/mesa'), ctxAnon)
    expect(r.para).toBe('/entrar?voltar=' + encodeURIComponent('/c/c1/mesa'))
  })
  it('não-membro cai em /campanhas', () => {
    const r = checarAcesso(rota('/c/c2/mesa'), ctxPlayer)
    expect(r.para).toBe('/campanhas')
  })
  it('jogador não acessa rotas do mestre', () => {
    for (const p of ['/c/c1/campanha', '/c/c1/campanha/convites', '/c/c1/campanha/ajustes', '/c/c1/biblioteca/minha', '/c/c1/biblioteca/minha/novo', '/c/c1/caderno/notas/nova', '/c/c1/caderno/sessoes/nova', '/c/c1/caderno/sessoes/s1/editar', '/c/c1/combate/iniciar']) {
      const r = checarAcesso(rota(p), ctxPlayer)
      expect(r && r.para, p).toBe('/c/c1/mesa')
      expect(r.aviso.titulo).toBe('Só o mestre da mesa faz isso.')
    }
  })
  it('jogador acessa mesa, ficha, combate, caderno, biblioteca e ajuda', () => {
    for (const p of ['/c/c1/mesa', '/c/c1/ficha', '/c/c1/ficha/f1', '/c/c1/combate', '/c/c1/caderno', '/c/c1/caderno/notas/n1', '/c/c1/caderno/sessoes/s1', '/c/c1/biblioteca', '/c/c1/biblioteca/npcs-da-mesa', '/c/c1/ajuda']) {
      expect(checarAcesso(rota(p), ctxPlayer), p).toBeNull()
    }
  })
  it('o mestre acessa tudo', () => {
    for (const p of ['/c/c1/campanha', '/c/c1/campanha/convites', '/c/c1/campanha/ajustes', '/c/c1/biblioteca/minha', '/c/c1/caderno/notas/nova', '/c/c1/combate/iniciar']) {
      expect(checarAcesso(rota(p), ctxGm), p).toBeNull()
    }
  })
})

describe('eventosVisiveis — audiência do feed no cliente (espelha o servidor)', () => {
  const eventos = [
    { id: 1, type: 'message', visibility: 'public', actor: { id: 'u1' }, payload: { body: 'oi' } },
    { id: 2, type: 'roll', visibility: 'gm', actor: { id: 'u-gm' }, payload: {} },
    { id: 3, type: 'whisper', visibility: 'whisper', actor: { id: 'u-gm' }, payload: { recipientUserId: 'u-rafa', body: 'segredo' } },
    { id: 4, type: 'whisper', visibility: 'whisper', actor: { id: 'u-leo' }, payload: { recipientUserId: 'u-gm', body: 'outro' } },
    { id: 5, type: 'death_save', visibility: 'public', actor: { id: 'u-gm' }, payload: {} },
  ]
  it('jogador não vê rolagem privada nem sussurro alheio', () => {
    const v = eventosVisiveis(eventos, { user: { id: 'u-rafa' }, role: 'player' }).map((e) => e.id)
    expect(v).toEqual([1, 3, 5])
  })
  it('mestre vê rolagem privada e sussurros em que participa (não o de outro par)', () => {
    const v = eventosVisiveis(eventos, { user: { id: 'u-gm' }, role: 'gm' }).map((e) => e.id)
    expect(v).toEqual([1, 2, 3, 4, 5])
  })
})
