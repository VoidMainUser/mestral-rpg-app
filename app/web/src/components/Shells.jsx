import { useEffect, useRef, useState } from 'react'
import { Icon, Link, Selo, Spinner, corDe } from './ui.jsx'
import { navegar, rotaAtualPath } from '../router.js'
import { useCampanha } from '../context/CampaignContext.jsx'
import { apontamentoDispensado, dispensarApontamento, APONTAMENTOS } from '../help.js'
import { lerEstadoPWA, assinarPWA, aplicarAtualizacao } from '../pwa.js'
import { temaAtual, definirTema, assinarTema } from '../theme.js'
import { PushFaixa } from './PushFaixa.jsx'

export function usePWA() {
  const [st, setSt] = useState(lerEstadoPWA())
  useEffect(() => assinarPWA(setSt), [])
  return st
}

/* IB4/TO-14: o tema é lido da assinatura única de theme.js — botão do topo e
   segmented da Ajuda refletem a mesma troca no mesmo instante. */
export function useTema() {
  const [tema, setTema] = useState(() => temaAtual())
  useEffect(() => assinarTema(setTema), [])
  return tema
}

/* TO-15: região viva única por shell com o botão — anuncia uma vez por troca,
   nada no carregamento. */
export function AnuncioTema() {
  const [msg, setMsg] = useState('')
  const anterior = useRef(null)
  useEffect(() => assinarTema((t) => {
    if (anterior.current === null) { anterior.current = t; return }
    if (anterior.current === t) return
    anterior.current = t
    const texto = t === 'claro'
      ? 'Tema claro ativado — vale só neste aparelho.'
      : 'Tema escuro ativado (padrão) — vale só neste aparelho.'
    // limpa e reescreve o mesmo nó para a mesma frase ser anunciada de novo
    setMsg('')
    setTimeout(() => setMsg(texto), 20)
  }), [])
  return <span className="ms-sr" aria-live="polite" aria-atomic="true" data-anuncio-tema>{msg}</span>
}

/* C66 (ux\25): botão de topo só-ícone — 44×44, glifo 24, ícone = tema atual,
   nome = ação, sem aria-pressed; o mesmo componente em todos os shells. */
export function BotaoTema() {
  const tema = useTema()
  const claro = tema === 'claro'
  return (
    <>
      <button
        type="button"
        className="ms-topo-btn ms-topo-btn--tema pub-tema"
        data-btn-tema
        onClick={() => definirTema(claro ? 'escuro' : 'claro')}
        aria-label={claro ? 'Mudar para o tema escuro' : 'Mudar para o tema claro'}
        title={claro ? 'Tema claro — toque para escuro' : 'Tema escuro — toque para claro'}
      >
        <Icon n={claro ? 'sol' : 'lua'} s={24} />
      </button>
      <AnuncioTema />
    </>
  )
}

export function PublicShell({ children, direita, largo }) {
  return (
    <div className="app app--publica">
      <a className="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>
      <header className="pub-cab">
        {/* LA-34: a marca é sempre `/` — logado, o guard resolve 1 ativa → Mesa, senão /campanhas. */}
        <Link className="pub-marca" to="/" aria-label="Mestral — início">
          <Icon n="dado" s={22} />Mestral
        </Link>
        <span className="pub-cab__esp"></span>
        {direita}
        <BotaoTema />
      </header>
      <main className="pub-corpo" id="conteudo" tabIndex={-1}>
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
  const semRede = !camp.online
  const aviso = camp.wsAviso
  const limite = aviso?.code === 'too_many_connections' || camp.ws === 'limite'
  /* BETA-J5-01: «Sem conexão» só quando a rede do navegador está fora — o canal ao vivo
     (WS) tem aviso próprio e NUNCA bloqueia leitura, envio ou salvamento. */
  const canalRuim = !semRede && !camp.aoVivo && ['reconectando', 'limite', 'expirado', 'proibido'].includes(camp.ws)
  return (
    <>
      {semRede ? (
        <div className="app-banner ms-banner" role="status" data-banner="sem-rede">
          <Icon n="alerta" s={18} />
          <div className="ms-banner__corpo"><b>Sem conexão.</b> Você continua vendo o que já carregou; mensagens, sussurros e rolagens ficam na fila.</div>
          <div className="ms-banner__acoes"><button type="button" className="ms-btn ms-btn--secundario" onClick={() => camp.reconectar()}>Tentar reconectar</button></div>
        </div>
      ) : limite ? (
        <div className="app-banner ms-banner ms-banner--aviso" role="status" data-banner="limite">
          <Icon n="alerta" s={18} />
          <div className="ms-banner__corpo">
            <b>Limite do canal ao vivo atingido.</b>{' '}
            {aviso?.limit
              ? (aviso.scope === 'ip' ? 'Esta rede já tem ' + aviso.limit + ' conexões ao vivo abertas.' : 'Esta conta já tem ' + aviso.limit + ' conexões ao vivo abertas.')
              : 'O servidor recusou uma conexão ao vivo extra.'}{' '}
            Você continua lendo e pode salvar e enviar normalmente; o ao vivo volta sozinho.
          </div>
          <div className="ms-banner__acoes"><button type="button" className="ms-btn ms-btn--secundario" onClick={() => camp.reconectar()}>Tentar de novo</button></div>
        </div>
      ) : canalRuim ? (
        <div className="app-banner ms-banner ms-banner--aviso" role="status" data-banner="reconectando">
          <Icon n="alerta" s={18} />
          <div className="ms-banner__corpo"><b>Ao vivo reconectando…</b> Ler, salvar e enviar continuam funcionando normalmente.</div>
          <div className="ms-banner__acoes"><button type="button" className="ms-btn ms-btn--secundario" onClick={() => camp.reconectar()}>Tentar reconectar</button></div>
        </div>
      ) : null}
      {reconectado && semRede === false ? (
        <div className="app-banner ms-banner ms-banner--sucesso" role="status">
          <Icon n="check" s={18} />
          <div className="ms-banner__corpo"><b>Conexão restabelecida.</b> Sincronizando os itens guardados…</div>
        </div>
      ) : null}
      <PushFaixa />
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
  /* DT-07/TO-11: papel só quando conhecido — nunca «Jogador» para o mestre no carregamento/erro. */
  const papel = camp.papel === 'gm' ? 'Mestre' : camp.papel === 'player' ? 'Jogador' : ''
  /* TO-09: destino atual derivado do pathname (nunca da prop `aba`: a Ajuda recebe
     origem='campanha' e marcaria o ⚙ por engano). */
  const path = rotaAtualPath().split('?')[0]
  const naAjuda = /\/ajuda\/?$/.test(path)
  const nasConfig = /\/c\/[^/]+\/campanha(\/(convites|ajustes))?\/?$/.test(path)
  /* A11Y-04: a Ajuda é destino próprio (botão «?» marcado por aria-current) e recebe
     `aba` só como ORIGEM (para o «Voltar para …») — nenhuma aba/dock pode ficar
     marcado como página atual junto com o botão Ajuda. */
  const abaAtiva = naAjuda ? null : aba
  return (
    <div className="app" data-shell="1">
      <a className="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>
      <header className="app-cab">
        <Link className="ms-btn ms-btn--terciario app-cab__voltar" to="/campanhas" aria-label="Voltar para Campanhas">
          <Icon n="seta-esquerda" s={20} /><span className="app-cab__voltar-t">Campanhas</span>
        </Link>
        <div className="app-cab__t">
          <b>{c ? c.name : 'Campanha'}</b>
          {papel ? <small>{papel}</small> : null}
        </div>
        <div className="app-cab__acoes">
          <BotaoTema />
          <Link
            className="ms-topo-btn"
            to={'/c/' + camp.cid + '/ajuda'}
            aria-label="Ajuda"
            aria-current={naAjuda ? 'page' : undefined}
          >
            <Icon n="ajuda" s={24} />
          </Link>
          <Link
            className="ms-topo-btn"
            to={'/c/' + camp.cid + '/campanha'}
            aria-label="Configurações da campanha"
            aria-current={nasConfig ? 'page' : undefined}
          >
            <Icon n="engrenagem" s={24} />
          </Link>
        </div>
      </header>
      <AbasDesktop ativa={abaAtiva} />
      <div className="app-banners" id="banners">
        <Banners />
      </div>
      <main className={'app-corpo' + (classeCorpo ? ' ' + classeCorpo : '')} id="conteudo" tabIndex={-1}>
        <div className={'app-col' + (classeCol ? ' ' + classeCol : '')}>{children}</div>
      </main>
      {rodape}
      <DockCelular ativa={abaAtiva} />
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

export function VoltarLink({ to, children, ariaLabel, className }) {
  return (
    <Link className={'voltar-link' + (className ? ' ' + className : '')} to={to} aria-label={ariaLabel}>
      <Icon n="seta-esquerda" s={18} />{children}
    </Link>
  )
}

export { Selo, Spinner, corDe, navegar }