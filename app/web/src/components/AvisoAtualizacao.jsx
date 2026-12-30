import { useEffect, useState } from 'react'
import { Icon } from './ui.jsx'
import { lerEstadoPWA, assinarPWA, aplicarAtualizacao } from '../pwa.js'

/* Aviso discreto de nova versão nas telas públicas (login, convites, campanhas…).
   Dentro da campanha o banner do topo (CampaignShell → Banners) já faz esse papel, com o
   aviso da fila offline. Aqui é só um recado curto, aria-live="polite", sem interromper:
   o usuário escolhe quando recarregar (nunca recarregamos sozinhos). */
export function AvisoAtualizacao() {
  const [pwa, setPwa] = useState(lerEstadoPWA())
  const [adiado, setAdiado] = useState(false)
  useEffect(() => assinarPWA(setPwa), [])
  if (!pwa.podeAtualizar || adiado) return null
  return (
    <div className="ms-aviso-versao" role="status" aria-live="polite">
      <Icon n="atualizar" s={18} />
      <span className="ms-aviso-versao__texto">Há uma nova versão.</span>
      <button type="button" className="ms-btn ms-btn--primario ms-btn--48" disabled={pwa.atualizando} onClick={() => aplicarAtualizacao()}>Recarregar</button>
      <button type="button" className="ms-btn ms-btn--terciario ms-btn--48" onClick={() => setAdiado(true)}>Agora não</button>
    </div>
  )
}
