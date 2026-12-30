import { describe, it, expect } from 'vitest'
import { useState } from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { Dialogo } from '../src/components/ui.jsx'

function Cena() {
  const [aberto, setAberto] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setAberto(true)}>Destinatário: a mesa</button>
      <Dialogo aberto={aberto} titulo="Escolher destinatário" onFechar={() => setAberto(false)}>
        <button type="button" onClick={() => setAberto(false)}>Para: a mesa</button>
      </Dialogo>
    </>
  )
}

describe('Dialogo — foco volta ao gatilho ao fechar (R2-09/F6)', () => {
  it('ao fechar pelo botão interno, o foco volta ao botão que abriu o diálogo', async () => {
    render(<Cena />)
    const gatilho = screen.getByRole('button', { name: /Destinatário: a mesa/ })
    gatilho.focus()
    expect(document.activeElement).toBe(gatilho)
    fireEvent.click(gatilho)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Para: a mesa/ }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(gatilho))
  })

  it('ao fechar pelo ×, o foco também volta ao gatilho; sem gatilho não quebra', async () => {
    const { unmount } = render(<Cena />)
    const gatilho = screen.getByRole('button', { name: /Destinatário: a mesa/ })
    gatilho.focus()
    fireEvent.click(gatilho)
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(gatilho))
    unmount()
    render(<Dialogo aberto titulo="X" onFechar={() => {}}>conteúdo</Dialogo>)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
