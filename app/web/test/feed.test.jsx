import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { filtrarFeed, EventoCard, PendenteCard } from '../src/components/feed.jsx'

const camp = {
  cid: 'c1', uid: 'u-rafa', gm: false, membros: [{ userId: 'u-rafa', name: 'Rafa', role: 'player' }, { userId: 'u-gm', name: 'Mestre', role: 'gm' }], usuario: { id: 'u-rafa', name: 'Rafa' }, combate: null,
}

const eventos = [
  { id: 1, type: 'message', visibility: 'public', actor: { id: 'u-gm', name: 'Mestre' }, payload: { body: 'A porta range.' }, createdAt: '2026-12-29T21:00:00.000Z' },
  { id: 2, type: 'roll', visibility: 'public', actor: { id: 'u-rafa', name: 'Rafa' }, payload: { expression: '2d20kh1+5', dc: 15, result: { expression: '2d20kh1+5', total: 17, modifier: 5, groups: [{ count: 2, sides: 20, keep: 'kh', keepCount: 1, dice: [{ sides: 20, value: 6, kept: false }, { sides: 20, value: 12, kept: true }] }] } }, createdAt: '2026-12-29T21:01:00.000Z' },
  { id: 3, type: 'whisper', visibility: 'whisper', actor: { id: 'u-gm', name: 'Mestre' }, payload: { body: 'O baú está armado.', recipientUserId: 'u-rafa' }, createdAt: '2026-12-29T21:02:00.000Z' },
  { id: 4, type: 'handout', visibility: 'public', actor: { id: 'u-gm', name: 'Mestre' }, payload: { noteId: 'n1', title: 'Mapa do vale', excerpt: 'Um trecho.', noteVisibility: 'public' }, createdAt: '2026-12-29T21:03:00.000Z' },
  { id: 5, type: 'death_save', visibility: 'public', actor: { id: 'u-gm', name: 'Mestre' }, payload: { characterName: 'Lira', d20: 12, outcome: 'success', successes: 1, failures: 0, deathState: 'dying', manual: false }, createdAt: '2026-12-29T21:04:00.000Z' },
  { id: 6, type: 'hp', visibility: 'public', actor: { id: 'u-gm', name: 'Mestre' }, payload: { characterName: 'Lira', before: 7, after: 0, max: 12, deathState: 'dying', deathSaves: { successes: 0, failures: 0 } }, createdAt: '2026-12-29T21:05:00.000Z' },
  { id: 7, type: 'combat', visibility: 'public', actor: { id: 'u-gm', name: 'Mestre' }, payload: { action: 'turn_advanced', round: 2, currentTurn: 1 }, createdAt: '2026-12-29T21:06:00.000Z' },
  { id: 8, type: 'session', visibility: 'public', actor: { id: 'u-gm', name: 'Mestre' }, payload: { sessionId: 's1', action: 'created', title: 'A noite do sino', date: '2026-12-27' }, createdAt: '2026-12-29T21:07:00.000Z' },
]

describe('filtro do feed', () => {
  it('tudo devolve todos', () => expect(filtrarFeed(eventos, 'tudo')).toHaveLength(8))
  it('filtra por tipo', () => {
    expect(filtrarFeed(eventos, 'roll').map((e) => e.id)).toEqual([2])
    expect(filtrarFeed(eventos, 'whisper').map((e) => e.id)).toEqual([3])
    expect(filtrarFeed(eventos, 'handout').map((e) => e.id)).toEqual([4])
    expect(filtrarFeed(eventos, 'combat').map((e) => e.id)).toEqual([7])
    expect(filtrarFeed(eventos, 'session').map((e) => e.id)).toEqual([8])
  })
  it('PV agrupa hp e death_save', () => {
    expect(filtrarFeed(eventos, 'pv').map((e) => e.id)).toEqual([5, 6])
  })
})

describe('EventoCard', () => {
  it('mensagem mostra autor e texto', () => {
    render(<EventoCard ev={eventos[0]} camp={camp} />)
    expect(screen.getByText('Mestre')).toBeInTheDocument()
    expect(screen.getByText('A porta range.')).toBeInTheDocument()
  })
  it('rolagem com vantagem mostra o descartado (derivado de kept) e o veredito com CD', () => {
    render(<EventoCard ev={eventos[1]} camp={{ ...camp, uid: 'u-rafa' }} />)
    expect(screen.getByText('6 (descartado)')).toBeInTheDocument()
    expect(screen.getByText('Vantagem')).toBeInTheDocument()
    expect(screen.getByText('Passou · CD 15')).toBeInTheDocument()
    expect(screen.getByText('17')).toBeInTheDocument()
  })
  it('rolagem sem CD não dá veredito', () => {
    const ev = { ...eventos[1], id: 9, payload: { expression: '1d20', result: { expression: '1d20', total: 4, modifier: 0, groups: [{ count: 1, sides: 20, keep: null, keepCount: null, dice: [{ sides: 20, value: 4, kept: true }] }] } } }
    render(<EventoCard ev={ev} camp={camp} />)
    expect(screen.getByText('Sem CD · Total 4')).toBeInTheDocument()
  })
  it('RL2: rolagem com rótulo mostra o rótulo (pt-BR) e mantém o resultado igual', () => {
    const ev = { ...eventos[1], id: 11, payload: { ...eventos[1].payload, label: 'Furtividade' } }
    const { container } = render(<EventoCard ev={ev} camp={camp} />)
    const rot = screen.getByText('Furtividade')
    expect(rot).toHaveClass('ms-evento__titulo', 'ms-rolagem__rotulo')
    expect(rot).toHaveAttribute('lang', 'pt-BR')
    // formato do resultado intacto: descartado, total e veredito com CD
    expect(screen.getByText('6 (descartado)')).toBeInTheDocument()
    expect(screen.getByText('Passou · CD 15')).toBeInTheDocument()
    expect(screen.getByText('17')).toBeInTheDocument()
    expect(screen.getByText('Vantagem')).toBeInTheDocument()
    // o rótulo fica antes da equação (título do cartão)
    const eq = container.querySelector('.ms-rolagem__equacao')
    expect(rot.compareDocumentPosition(eq) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
  it('RL2: rolagem sem rótulo continua idêntica (nenhum título extra)', () => {
    const { container } = render(<EventoCard ev={eventos[1]} camp={camp} />)
    expect(container.querySelector('.ms-rolagem__rotulo')).toBeNull()
    expect(container.querySelector('.ms-evento__titulo')).toBeNull()
    expect(screen.queryByText('Furtividade')).toBeNull()
    expect(screen.getByText('Passou · CD 15')).toBeInTheDocument()
  })
  it('RL2: rótulo vazio/só espaços não vira título', () => {
    const ev = { ...eventos[1], id: 12, payload: { ...eventos[1].payload, label: '   ' } }
    const { container } = render(<EventoCard ev={ev} camp={camp} />)
    expect(container.querySelector('.ms-rolagem__rotulo')).toBeNull()
  })
  it('RL2: rótulo é texto do usuário — não é traduzido nem interpretado como HTML', () => {
    const ev = { ...eventos[1], id: 13, payload: { ...eventos[1].payload, label: 'Percepção <b>×</b>' } }
    const { container } = render(<EventoCard ev={ev} camp={camp} />)
    expect(screen.getByText('Percepção <b>×</b>')).toBeInTheDocument()
    expect(container.querySelector('.ms-rolagem__rotulo b')).toBeNull()
  })
  it('RL2: cartão pendente (fila offline) mostra o rótulo guardado', () => {
    const item = { tipo: 'rolagem', hora: '10:00', payload: { expression: '1d20+3', dc: null, visibility: 'public', label: 'Atletismo' } }
    render(<PendenteCard item={item} />)
    expect(screen.getByText('Atletismo')).toBeInTheDocument()
    expect(screen.getByText('1d20+3')).toBeInTheDocument()
  })
  it('sussurro do mestre para o jogador mostra a direção e o aviso de expiração', () => {
    render(<EventoCard ev={eventos[2]} camp={camp} />)
    expect(screen.getByText('Mestre → você')).toBeInTheDocument()
    expect(screen.getByText(/expira em ~30 dias e não vai para o backup/)).toBeInTheDocument()
  })
  it('teste de morte mostra d20, resultado e contador 3×3 acessível', () => {
    render(<EventoCard ev={eventos[4]} camp={camp} />)
    expect(screen.getByText('Teste de morte')).toBeInTheDocument()
    expect(screen.getByText('Sucesso')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: /Testes de morte: 1 de 3 sucessos, 0 de 3 falhas/ })).toBeInTheDocument()
  })
  it('handout público traz link para a nota; nota só-mestre não vaza trecho', () => {
    render(<EventoCard ev={eventos[3]} camp={camp} />)
    expect(screen.getByText('Mapa do vale')).toBeInTheDocument()
    expect(screen.getByText('Um trecho.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Abrir nota/ })).toHaveAttribute('href', '/c/c1/caderno/notas/n1')
    const secreto = { id: 10, type: 'handout', visibility: 'public', actor: { id: 'u-gm' }, payload: { noteId: 'n2', title: 'Segredo', excerpt: '', noteVisibility: 'gm_only' }, createdAt: '2026-12-29T21:03:00.000Z' }
    render(<EventoCard ev={secreto} camp={camp} />)
    expect(screen.getByText('Segredo')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Abrir nota/ })).toHaveTextContent('Abrir nota')
  })
  it('PV em 0 mostra estado de morte e contadores', () => {
    render(<EventoCard ev={eventos[5]} camp={camp} />)
    expect(screen.getByText(/7 → 0 de 12 · Caída/)).toBeInTheDocument()
  })
  it('combate e sessão viram cartões com link', () => {
    render(<EventoCard ev={eventos[6]} camp={{ ...camp, combate: { id: 'cb' } }} />)
    expect(screen.getByText(/Turno avançou/)).toBeInTheDocument()
    render(<EventoCard ev={eventos[7]} camp={camp} />)
    expect(screen.getByText('A noite do sino')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Ver sessão/ })).toHaveAttribute('href', '/c/c1/caderno/sessoes/s1')
  })
})
