import { describe, it, expect } from 'vitest'
import { casarRota, checarAcesso, eventosVisiveis, ROTAS, destinoRaizLogado } from '../src/router.js'
import { voltarSeguro, destinoPosLogin, textoPerdidos } from '../src/auth/voltar.js'

const ctxGm = { setupRequired: false, user: { id: 'u-gm', name: 'Mestre' }, campanhas: [{ id: 'c1', role: 'gm', status: 'active' }] }
const ctxPlayer = { setupRequired: false, user: { id: 'u-rafa', name: 'Rafa' }, campanhas: [{ id: 'c1', role: 'player', status: 'active' }] }
const ctxAnon = { setupRequired: false, user: null, campanhas: [] }

function rota(path) {
  const u = new URL(path, 'http://localhost')
  return casarRota(u.pathname, u.search)
}

describe('casarRota — rotas do protótipo + auth v2 (landing, conta, setup aposentado)', () => {
  const esperado = [
    ['/', 'raiz'], ['/entrar', 'entrar'], ['/criar-conta', 'criar-conta'], ['/criar-conta/enviado', 'criar-conta-enviado'],
    ['/esqueci-senha', 'esqueci-senha'], ['/esqueci-senha/enviado', 'esqueci-senha-enviado'],
    ['/confirmar-email', 'confirmar-email'], ['/redefinir-senha', 'redefinir-senha'], ['/trocar-senha', 'trocar-senha'],
    ['/conta', 'conta'], ['/conta/definir-senha', 'conta-definir-senha'], ['/conta/excluir', 'conta-excluir'], ['/conta/excluida', 'conta-excluida'],
    ['/setup', 'setup'], ['/primeiro-acesso', 'primeiro-acesso'],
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
  it('reconhece todas as rotas listadas', () => {
    expect(ROTAS.length).toBe(50)
    for (const [path, nome] of esperado) expect(casarRota(new URL(path, 'http://x').pathname).nome, path).toBe(nome)
  })
  it('rota desconhecida cai em 404', () => {
    for (const p of ['/nao-existe', '/c/x/inexistente', '/convite', '/c/só/dois', '/conta/qualquer']) {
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

describe('checarAcesso — landing, auth v2 e guards por papel', () => {
  it('raiz: deslogado fica na landing; logado vai para Mesa (1 ativa) ou /campanhas', () => {
    expect(checarAcesso(rota('/'), ctxAnon)).toBeNull()
    expect(checarAcesso(rota('/'), { setupRequired: true, user: null })).toBeNull()
    expect(checarAcesso(rota('/'), ctxGm).para).toBe('/c/c1/mesa')
    expect(destinoRaizLogado([{ id: 'c1', role: 'gm', status: 'archived' }])).toBe('/campanhas')
    expect(destinoRaizLogado([{ id: 'c1', role: 'gm' }, { id: 'c2', role: 'player' }])).toBe('/campanhas')
    expect(destinoRaizLogado([])).toBe('/campanhas')
  })
  it('setup aposentado: /setup e /primeiro-acesso redirecionam', () => {
    expect(checarAcesso(rota('/setup'), { setupRequired: true, user: null }).para).toBe('/criar-conta')
    expect(checarAcesso(rota('/primeiro-acesso'), { setupRequired: true, user: null }).para).toBe('/criar-conta')
    expect(checarAcesso(rota('/setup'), ctxGm).para).toBe('/entrar')
    expect(checarAcesso(rota('/primeiro-acesso'), ctxGm).para).toBe('/entrar')
  })
  it('rotas públicas não pedem sessão', () => {
    for (const p of ['/entrar', '/criar-conta', '/criar-conta/enviado', '/esqueci-senha', '/esqueci-senha/enviado', '/redefinir-senha', '/confirmar-email', '/conta/excluida', '/licenca', '/privacidade', '/termos', '/documentos', '/convite/tok', '/convite/tok/aceitar']) {
      expect(checarAcesso(rota(p), ctxAnon), p).toBeNull()
    }
  })
  it('com sessão, telas só-anônimas vão para campanhas (ou voltar seguro)', () => {
    for (const p of ['/entrar', '/criar-conta', '/esqueci-senha', '/redefinir-senha', '/confirmar-email', '/criar-conta/enviado']) {
      expect(checarAcesso(rota(p), ctxGm).para, p).toBe('/campanhas')
    }
    expect(checarAcesso(rota('/entrar?voltar=%2Fconvite%2Ftok'), ctxGm).para).toBe('/convite/tok')
    expect(checarAcesso(rota('/entrar?voltar=%2F%2Fevil.com'), ctxGm).para).toBe('/campanhas')
  })
  it('visitante sem sessão em rota interna volta para /entrar com voltar=', () => {
    expect(checarAcesso(rota('/c/c1/mesa'), ctxAnon).para).toBe('/entrar?voltar=' + encodeURIComponent('/c/c1/mesa'))
    expect(checarAcesso(rota('/conta'), ctxAnon).para).toBe('/entrar?voltar=' + encodeURIComponent('/conta'))
    expect(checarAcesso(rota('/conta/excluir'), ctxAnon).para).toBe('/entrar?voltar=' + encodeURIComponent('/conta/excluir'))
    expect(checarAcesso(rota('/trocar-senha'), ctxAnon).para).toBe('/entrar?voltar=' + encodeURIComponent('/trocar-senha'))
  })
  /* U7-A3: sessão expirada (havia sessão guardada e o /me deu 401) usa o MESMO caminho do 401. */
  it('sessão expirada no guard leva motivo=sessao e voltar sanitizado', () => {
    const exp = { ...ctxAnon, sessaoExpirada: true }
    expect(checarAcesso(rota('/campanhas'), exp).para).toBe('/entrar?motivo=sessao&voltar=' + encodeURIComponent('/campanhas'))
    expect(checarAcesso(rota('/c/c1/mesa'), exp).para).toBe('/entrar?motivo=sessao&voltar=' + encodeURIComponent('/c/c1/mesa'))
    expect(checarAcesso(rota('/conta'), exp).para).toBe('/entrar?motivo=sessao&voltar=' + encodeURIComponent('/conta'))
    // rota que não passa na regra única de `voltar` cai em /campanhas
    const r = rota('/entrar?motivo=sessao')
    expect(checarAcesso(r, exp)).toBeNull()
  })
  it('não-membro cai em /campanhas', () => {
    expect(checarAcesso(rota('/c/c2/mesa'), ctxPlayer).para).toBe('/campanhas')
  })
  it('jogador acessa Membros (/c/:id/campanha) mas não convites/ajustes', () => {
    expect(checarAcesso(rota('/c/c1/campanha'), ctxPlayer)).toBeNull()
    for (const p of ['/c/c1/campanha/convites', '/c/c1/campanha/ajustes', '/c/c1/biblioteca/minha', '/c/c1/biblioteca/minha/novo', '/c/c1/caderno/notas/nova', '/c/c1/caderno/sessoes/nova', '/c/c1/caderno/sessoes/s1/editar', '/c/c1/combate/iniciar']) {
      const r = checarAcesso(rota(p), ctxPlayer)
      expect(r && r.para, p).toBe('/c/c1/mesa')
      expect(r.aviso.titulo).toBe('Só o mestre da mesa faz isso.')
    }
  })
  it('jogador acessa mesa, ficha, combate, caderno, biblioteca, ajuda e sua conta', () => {
    for (const p of ['/c/c1/mesa', '/c/c1/ficha', '/c/c1/ficha/f1', '/c/c1/combate', '/c/c1/caderno', '/c/c1/caderno/notas/n1', '/c/c1/caderno/sessoes/s1', '/c/c1/biblioteca', '/c/c1/biblioteca/npcs-da-mesa', '/c/c1/ajuda', '/conta', '/conta/excluir']) {
      expect(checarAcesso(rota(p), ctxPlayer), p).toBeNull()
    }
  })
  it('o mestre acessa tudo', () => {
    for (const p of ['/c/c1/campanha', '/c/c1/campanha/convites', '/c/c1/campanha/ajustes', '/c/c1/biblioteca/minha', '/c/c1/caderno/notas/nova', '/c/c1/combate/iniciar']) {
      expect(checarAcesso(rota(p), ctxGm), p).toBeNull()
    }
  })
})

describe('voltar seguro (contrato-auth §4.3) e perdidos', () => {
  it('aceita caminho interno válido e recusa o resto', () => {
    for (const ok of ['/c/c1/mesa', '/convite/abc', '/conta?x=1', '/campanhas']) expect(voltarSeguro(ok), ok).toBe(ok)
    for (const bad of ['//evil.com', 'https://evil.com', '/api/auth/me', '/entrar', '/criar-conta', '/criar-conta/enviado', '/esqueci-senha', '/redefinir-senha', '/confirmar-email', '/conta/excluida', '/setup', '/primeiro-acesso', '/', '', null, 42, '/' + 'a'.repeat(520), '/x y']) {
      expect(voltarSeguro(bad), String(bad)).toBeNull()
    }
  })
  /* FIX-SUI/SM-02: decodifica uma vez e rejeita '..' como segmento, barra
     invertida e barra/ponto codificados (%5C, %2F, %2E), inclusive dupla codificação. */
  it('recusa traversal e barras/pontos codificados (SM-02)', () => {
    for (const bad of [
      '/c/../admin', '/..', '/c/..', '/c/%2e%2e/admin', '/c/%2E%2E/admin', '/%2e%2e/etc',
      '/c%5Cadmin', '/c/%5Cadmin', '/c/%5cadmin', '/c\\admin', '/c/%2fadmin', '/c/%2Fadmin',
      '/c/%252e%252e/admin', '/c/%255Cadmin', '/c/%252fadmin',
      '/c/c1/mesa?voltar=%2Fc%2Fc1', '/%65ntrar', '/%2f%2fevil.com',
    ]) {
      expect(voltarSeguro(bad), bad).toBeNull()
    }
    // query legítima com espaço codificado continua valendo (o caminho é interno)
    expect(voltarSeguro('/c/c1/mesa?q=a%20b')).toBe('/c/c1/mesa?q=a%20b')
  })
  it('com sessão, /confirmar-email com token abre (conta pendente veio do aceite); sem token vai a /campanhas', () => {
    const ctx = { setupRequired: false, user: { id: 'u1' }, campanhas: [] }
    expect(checarAcesso(rota('/confirmar-email?token=abc123'), ctx)).toBeNull()
    expect(checarAcesso(rota('/confirmar-email'), ctx)).toEqual({ para: '/campanhas' })
  })
  it('destino pós-login usa /campanhas quando não há voltar válido', () => {
    expect(destinoPosLogin('/c/c1/mesa')).toBe('/c/c1/mesa')
    expect(destinoPosLogin('//evil')).toBe('/campanhas')
    expect(destinoPosLogin(undefined)).toBe('/campanhas')
  })
  it('perdidos 1–99 vira texto; fora disso some', () => {
    expect(textoPerdidos(1)).toBe('Você tinha 1 item ainda não enviado — ele não foi entregue.')
    expect(textoPerdidos('2')).toBe('Você tinha 2 itens ainda não enviados — eles não foram entregues.')
    expect(textoPerdidos(0)).toBeNull()
    expect(textoPerdidos(100)).toBeNull()
    expect(textoPerdidos('abc')).toBeNull()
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
    expect(eventosVisiveis(eventos, { user: { id: 'u-rafa' }, role: 'player' }).map((e) => e.id)).toEqual([1, 3, 5])
  })
  it('mestre vê rolagem privada e sussurros em que participa (não o de outro par)', () => {
    expect(eventosVisiveis(eventos, { user: { id: 'u-gm' }, role: 'gm' }).map((e) => e.id)).toEqual([1, 2, 3, 4, 5])
  })
})
