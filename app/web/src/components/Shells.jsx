import { useEffect, useState } from 'react'
import { Icon, Link, Selo, Spinner, corDe } from './ui.jsx'
import { navegar } from '../router.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useCampanha } from '../context/CampaignContext.jsx'
import { apontamentoDispensado, dispensarApontamento, APONTAMENTOS } from '../help.js'
import { lerEstadoPWA, assinarPWA, aplicarAtualizacao } from '../pwa.js'

export function usePWA() {
  const [st, setSt] = useState(lerEstadoPWA())
  useEffect(() => assinarPWA(setSt), [])
  return st
}

export function PublicShell({ children, direita, largo }) {
  const auth = useAuth()
  return (
    <div className="app app--publica">
      <a className="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>
      <header className="pub-cab">
        <Link className="pub-marca" to={auth.user ? '/campanhas' : '/'} aria-label="Mestral — início">
          <Icon n="dado" s={22} />Mestral
        </Link>
        <span className="pub-cab__esp"></span>
        {direita}
      </header>
      <main className="pub-corpo" id="conteudo">
        <div className={'pub-col' + (largo ? ' pub-col--largo' : '')}>{children}</div>
      </main>
    </div>
  )
}

export const ABAS = [
  { id: 'mesa', nome: 'Mesa', icone: 'mesa' },
  { id: 'ficha', nome: 'Ficha', icone: 'ficha' },
  { id: 'combate', nome: 'Combate', icone: 'combate' },
  { id: 'caderno', nome: 'Caderno', icone: 'caderno' },
  { id: 'biblioteca', nome: 'Biblioteca', icone: 'biblioteca' },
]

function badgesAbas(camp) {
  const b = {}
  if (camp.combate) {
    b.combate = { txt: 'R' + (camp.combate.round ?? 1) }
    const atual = (camp.combate.combatants || []).find((x) => x.id === camp.combate.currentCombatantId)
    if (atual?.characterId) {
      const f = camp.personagens.find((x) => x.id === atual.characterId)
      if (f && f.ownerUserId === camp.uid) b.combate = { txt: 'Sua vez' }
    }
  }
  return b
}

function AbasDesktop({ ativa }) {
  const camp = useCampanha()
  const b = badgesAbas(camp)
  const cid = camp.cid
  return (
    <div className="app-abas">
      <nav className="ms-abas" aria-label="Abas da campanha">
        {ABAS.map((t) => {
          const at = t.id === ativa
          const bd = b[t.id]
          const aria = t.nome + (bd ? ' — ' + bd.txt : '')
          return (
            <Link key={t.id} className={'ms-aba' + (at ? ' is-ativa' : '')} to={'/c/' + cid + '/' + t.id} aria-current={at ? 'page' : undefined} aria-label={aria}>
              <Icon n={t.icone} s={20} />
              {t.nome}
              {bd ? <span className={'ms-aba__badge' + (bd.suave ? ' ms-aba__badge--suave' : '')}>{bd.txt}</span> : null}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

function DockCelular({ ativa }) {
  const camp = useCampanha()
  const b = badgesAbas(camp)
  const cid = camp.cid
  return (
    <nav className="ms-dock app-dock" aria-label="Abas da campanha">
      {ABAS.map((t) => {
        const at = t.id === ativa
        const bd = b[t.id]
        const aria = t.nome + (bd ? ' — ' + bd.txt : '')
        return (
          <Link key={t.id} className={'ms-dock__item' + (at ? ' is-ativa' : '')} to={'/c/' + cid + '/' + t.id} aria-current={at ? 'page' : undefined} aria-label={aria}>
            <Icon n={t.icone} s={24} />
            {t.nome}
            {bd ? <span className={'ms-dock__badge' + (bd.suave ? ' ms-dock__badge--suave' : '')}>{bd.txt}</span> : null}
          </Link>
        )
      })}
    </nav>
  )
}

function Banners() {
  const camp = useCampanha()
  const pwa = usePWA()
  const [adiado, setAdiado] = useState(false)
  const reconectado = camp.reconectadoAte && Date.now() < camp.reconectadoAte
  if (!camp.online) {
    return (
      <div className="app-banner ms-banner" role="status">
        <Icon n="alerta" s={18} />
        <div className="ms-banner__corpo"><b>Sem conexão.</b> Você continua vendo o que já carregou; mensagens, sussurros e rolagens ficam na fila.</div>
      </div>
    )
  }
  return (
    <>
      {reconectado ? (
        <div className="app-banner ms-banner ms-banner--sucesso" role="status">
          <Icon n="check" s={18} />
          <div className="ms-banner__corpo"><b>Conexão restabelecida.</b> Sincronizando os itens guardados…</div>
        </div>
      ) : null}
      {pwa.podeAtualizar && !adiado ? (
        <div className="app-banner ms-banner ms-banner--info" role="status" aria-live="polite">
          <Icon n="atualizar" s={18} />
          <div className="ms-banner__corpo">
            <b>Nova versão disponível</b> — atualize quando puder.
            {camp.fila.length ? ' Há ' + camp.fila.length + (camp.fila.length === 1 ? ' item' : ' itens') + ' na fila — sincronize antes de atualizar.' : ''}
          </div>
          <div className="ms-banner__acoes">
            <button type="button" className="ms-btn ms-btn--primario ms-btn--48" disabled={camp.fila.length > 0} onClick={() => aplicarAtualizacao()}>Atualizar</button>
            <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={() => setAdiado(true)}>Agora não</button>
          </div>
        </div>
      ) : null}
      {camp.campanha?.status === 'archived' ? (
        <div className="app-banner ms-banner ms-banner--aviso" role="status">
          <Icon n="info" s={18} />
          <div className="ms-banner__corpo"><b>Campanha arquivada.</b> O mestre pode reabrir em Campanha → Ajustes.</div>
        </div>
      ) : null}
    </>
  )
}

export function CampaignShell({ aba, children, rodape, classeCorpo, classeCol }) {
  const camp = useCampanha()
  const c = camp.campanha
  const gm = camp.gm
  const papel = gm ? 'Mestre' : 'Jogador'
  return (
    <div className="app" data-shell="1">
      <a className="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>
      <header className="app-cab">
        <Link className="ms-btn ms-btn--terciario app-cab__voltar" to="/campanhas" aria-label="Voltar para Campanhas">
          <Icon n="seta-esquerda" s={20} /><span className="app-cab__voltar-t">Campanhas</span>
        </Link>
        <div className="app-cab__t">
          <b>{c ? c.name : 'Campanha'}</b>
          <small>{papel}</small>
        </div>
        <Link className="ms-btn ms-btn--secundario ms-btn--icone" to={'/c/' + camp.cid + '/ajuda'} aria-label="Ajuda">
          <Icon n="ajuda" s={20} />
        </Link>
        {gm ? (
          <Link className="ms-btn ms-btn--secundario ms-btn--icone" to={'/c/' + camp.cid + '/campanha'} aria-label="Campanha (membros, convites, ajustes)">
            <Icon n="engrenagem" s={20} />
          </Link>
        ) : null}
      </header>
      <AbasDesktop ativa={aba} />
      <div className="app-banners" id="banners">
        <Banners />
      </div>
      <main className={'app-corpo' + (classeCorpo ? ' ' + classeCorpo : '')} id="conteudo">
        <div className={'app-col' + (classeCol ? ' ' + classeCol : '')}>{children}</div>
      </main>
      {rodape}
      <DockCelular ativa={aba} />
    </div>
  )
}

export function Apontamento({ aba }) {
  const camp = useCampanha()
  const [visto, setVisto] = useState(() => apontamentoDispensado(camp.uid, aba))
  useEffect(() => { setVisto(apontamentoDispensado(camp.uid, aba)) }, [camp.uid, aba])
  if (visto || !APONTAMENTOS[aba]) return null
  return (
    <div className="ms-apontamento" role="note">
      <p>{APONTAMENTOS[aba]}</p>
      <div className="ms-apontamento__acoes">
        <button type="button" className="ms-btn ms-btn--secundario" onClick={() => { dispensarApontamento(camp.uid, aba); setVisto(true) }}>
          Entendi
        </button>
      </div>
    </div>
  )
}

export function VoltarLink({ to, children }) {
  return (
    <Link className="voltar-link" to={to}>
      <Icon n="seta-esquerda" s={18} />{children}
    </Link>
  )
}

export { Selo, Spinner, corDe, navegar }
