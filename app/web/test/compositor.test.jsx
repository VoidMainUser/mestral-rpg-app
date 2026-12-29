import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Compositor, exprRotulo, exprAria } from '../src/components/Compositor.jsx'
import { Contador3x3, Selo, Vazio } from '../src/components/ui.jsx'

const destinosGm = [{ id: 'mesa', nome: 'a mesa' }, { id: 'u-rafa', nome: 'Rafa' }]
const destinosPlayer = [{ id: 'mesa', nome: 'a mesa' }, { id: 'u-gm', nome: 'o mestre' }]

function baseProps(extra = {}) {
  return { gm: false, destinos: destinosPlayer, dest: 'mesa', texto: '', onTexto: vi.fn(), onEnviar: vi.fn(), expr: '1d20', onAbrirExpr: vi.fn(), cd: null, onAbrirCd: vi.fn(), privada: false, onTogglePrivada: vi.fn(), onRolar: vi.fn(), onAbrirDest: vi.fn(), filaCount: 0, ...extra }
}

describe('Compositor de 2 linhas', () => {
  it('linha 1: destino, campo de mensagem e Enviar secundário (ícone 44 px) — «Rolar» é a única primária', () => {
    render(<Compositor {...baseProps()} />)
    expect(screen.getByRole('button', { name: /Destinatário: a mesa/ })).toHaveTextContent('Para: a mesa ▾')
    expect(screen.getByRole('textbox', { name: 'Mensagem' })).toHaveAttribute('placeholder', 'Escreva para a mesa…')
    const enviar = screen.getByRole('button', { name: 'Enviar mensagem' })
    expect(enviar).toHaveClass('ms-btn--secundario')
    const rolar = screen.getByRole('button', { name: 'Rolar' })
    expect(rolar).toHaveClass('ms-btn--primario')
    expect(screen.getByRole('button', { name: /CD: sem CD/ })).toHaveTextContent('CD —')
  })

  it('submit do formulário chama onEnviar (Enter envia)', () => {
    const onEnviar = vi.fn()
    render(<Compositor {...baseProps({ onEnviar, texto: 'oi' })} />)
    fireEvent.submit(screen.getByRole('textbox', { name: 'Mensagem' }).closest('form'))
    expect(onEnviar).toHaveBeenCalledTimes(1)
  })

  it('digitar chama onTexto; Rolar chama onRolar; chips abrem os diálogos', () => {
    const props = baseProps()
    render(<Compositor {...props} />)
    fireEvent.change(screen.getByRole('textbox', { name: 'Mensagem' }), { target: { value: 'A porta abre' } })
    expect(props.onTexto).toHaveBeenCalledWith('A porta abre')
    fireEvent.click(screen.getByRole('button', { name: 'Rolar' }))
    expect(props.onRolar).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /Expressão: 1d20/ }))
    expect(props.onAbrirExpr).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /CD: sem CD/ }))
    expect(props.onAbrirCd).toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: /Destinatário/ }))
    expect(props.onAbrirDest).toHaveBeenCalled()
  })

  it('jogador NÃO vê o chip «Privada» (controle do mestre não é renderizado)', () => {
    render(<Compositor {...baseProps({ gm: false })} />)
    expect(screen.queryByRole('button', { name: /Rolagem privada/ })).toBeNull()
  })

  it('mestre vê «Privada» com aria-pressed e alterna', () => {
    const onTogglePrivada = vi.fn()
    render(<Compositor {...baseProps({ gm: true, destinos: destinosGm, onTogglePrivada })} />)
    const btn = screen.getByRole('button', { name: /Rolagem privada: desligada/ })
    expect(btn).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(btn)
    expect(onTogglePrivada).toHaveBeenCalled()
  })

  it('expressão V/D compõe o rótulo e o aria corretos', () => {
    expect(exprRotulo('2d20kh1')).toBe('Vantagem ▾')
    expect(exprRotulo('2d20kl1')).toBe('Desvantagem ▾')
    expect(exprRotulo('2d6+3')).toBe('2d6+3 ▾')
    expect(exprAria('2d20kh1')).toContain('vantagem')
    expect(exprAria('2d20kl1')).toContain('desvantagem')
    render(<Compositor {...baseProps({ expr: '2d20kh1+5' })} />)
    expect(screen.getByRole('button', { name: /Expressão: 2d20kh1 \(vantagem\)/ })).toHaveTextContent('Vantagem ▾')
  })

  it('destino de sussurro muda o placeholder, mostra a dica de privacidade e liga o chip', () => {
    render(<Compositor {...baseProps({ dest: 'u-gm', destinos: destinosPlayer })} />)
    expect(screen.getByRole('textbox', { name: 'Mensagem' })).toHaveAttribute('placeholder', 'Sussurro para o mestre — só vocês dois veem')
    expect(screen.getByText(/Só você e o mestre veem este sussurro/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Destinatário: sussurro para o mestre/ })).toHaveClass('ms-chip--ligado')
  })

  it('mostra a fila offline quando há itens guardados', () => {
    render(<Compositor {...baseProps({ filaCount: 3 })} />)
    expect(screen.getByText('3 guardadas')).toBeInTheDocument()
    expect(screen.getByText(/ficam na fila \(até 50\)/)).toBeInTheDocument()
  })
})

describe('Contador3x3 (testes de morte)', () => {
  it('desenha 3 caixas de sucesso e 3 de falha com aria-label descritivo', () => {
    const { container } = render(<Contador3x3 sucessos={2} falhas={1} />)
    expect(screen.getByRole('group', { name: 'Testes de morte: 2 de 3 sucessos, 1 de 3 falhas' })).toBeInTheDocument()
    expect(container.querySelectorAll('.cb-morte__q--ok.is-on')).toHaveLength(2)
    expect(container.querySelectorAll('.cb-morte__q--falha.is-on')).toHaveLength(1)
    expect(container.querySelectorAll('.cb-morte__q')).toHaveLength(6)
  })
  it('limita a 3 e aceita rótulo extra', () => {
    const { container } = render(<Contador3x3 sucessos={9} falhas={9} rotuloExtra="Lira" />)
    expect(screen.getByRole('group', { name: /3 de 3 sucessos, 3 de 3 falhas, Lira/ })).toBeInTheDocument()
    expect(container.querySelectorAll('.is-on')).toHaveLength(6)
  })
  it('zerado não marca nenhuma caixa', () => {
    const { container } = render(<Contador3x3 sucessos={0} falhas={0} />)
    expect(container.querySelectorAll('.is-on')).toHaveLength(0)
  })
})

describe('Selo e Vazio (primitivas do DS)', () => {
  it('Selo renderiza variante e ícone', () => {
    const { container } = render(<Selo tipo="ms-selo--info" icone="cadeado">Pública</Selo>)
    expect(screen.getByText('Pública')).toBeInTheDocument()
    expect(container.querySelector('.ms-selo--info')).toBeTruthy()
    expect(container.querySelector('use[href="#i-cadeado"]')).toBeTruthy()
  })
  it('Vazio mostra título, texto e CTA', () => {
    render(<Vazio icone="ficha" titulo="Sem fichas" texto="Crie a primeira."><button type="button">Criar</button></Vazio>)
    expect(screen.getByRole('heading', { name: 'Sem fichas' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Criar' })).toBeInTheDocument()
  })
})
