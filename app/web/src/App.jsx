import { useEffect, useMemo, useRef, useState } from 'react'
import { casarRota, checarAcesso, navegar, rotaAtualPath } from './router.js'
import { useAuth } from './context/AuthContext.jsx'
import { CampaignProvider, useCampanha } from './context/CampaignContext.jsx'
import { useToast } from './components/ui.jsx'
import { Mesa } from './screens/Mesa.jsx'
import { FichaLista, FichaFolha } from './screens/Ficha.jsx'
import { FichaNovo, FichaEditar } from './screens/FichaForm.jsx'
import { Combate, CombateIniciar } from './screens/Combate.jsx'
import { NotasLista, NotaEditor, NotaLeitura, SessoesLista, SessaoForm, SessaoDetalhe } from './screens/Caderno.jsx'
import { Catalogo, RegistroCatalogo, NpcsDaMesa, NpcMesaLeitor, MinhaBiblioteca, NpcDetalhe, NpcEditor } from './screens/Biblioteca.jsx'
import { Membros, Convites, Ajustes } from './screens/Campanha.jsx'
import { Ajuda } from './screens/Ajuda.jsx'
import { PrimeiroAcesso, Entrar, RedefinirSenha, Convite, ConviteAceitar, Licenca, Campanhas, Importar, NaoEncontrada } from './screens/Publicas.jsx'
import { informarEscopo } from './pwa.js'

function TelaCampanha({ rota }) {
  const { aba, sub, sub2, sub3 } = rota
  const cid = rota.cid
  const isGm = true
  if (aba === 'mesa') return <Mesa />
  if (aba === 'ficha') {
    if (sub === 'novo') return <FichaNovo />
    if (sub && sub2 === 'editar') return <FichaEditar key={sub} fid={sub} />
    if (sub) return <FichaFolha key={sub} fid={sub} />
    return <FichaLista />
  }
  if (aba === 'combate') return sub === 'iniciar' ? <CombateIniciar /> : <Combate />
  if (aba === 'caderno') {
    if (sub === 'sessoes') {
      if (sub2 === 'nova') return <SessaoForm key="nova" />
      if (sub2 && sub3 === 'editar') return <SessaoForm key={sub2 + ':ed'} sid={sub2} />
      if (sub2) return <SessaoDetalhe key={sub2} sid={sub2} />
      return <SessoesLista />
    }
    if (sub === 'notas') {
      if (sub2 === 'nova') return <NotaEditor key="nova" />
      if (sub2) return <NotaGuarda key={sub2} nid={sub2} />
      return <NotasLista />
    }
    return <NotasLista />
  }
  if (aba === 'biblioteca') {
    if (sub === 'catalogo' && sub2 && sub3) return <RegistroCatalogo key={sub2 + '/' + sub3} tipo={sub2} slug={sub3} />
    if (sub === 'npcs-da-mesa') return sub2 ? <NpcMesaLeitor key={sub2} nid={sub2} /> : <NpcsDaMesa />
    if (sub === 'minha') {
      if (sub2 === 'novo') return <NpcEditor key="novo" />
      if (sub2 && sub3 === 'editar') return <NpcEditor key={sub2 + ':ed'} nid={sub2} />
      if (sub2) return <NpcDetalhe key={sub2} nid={sub2} />
      return <MinhaBiblioteca />
    }
    return <Catalogo />
  }
  if (aba === 'campanha') {
    if (sub === 'convites') return <Convites />
    if (sub === 'ajustes') return <Ajustes />
    return <Membros />
  }
  if (aba === 'ajuda') return <Ajuda />
  return <NaoEncontrada cid={cid} />
}

function NotaGuarda({ nid }) {
  const camp = useCampanha()
  return camp.gm ? <NotaEditor nid={nid} /> : <NotaLeitura nid={nid} />
}

export function App() {
  const auth = useAuth()
  const toast = useToast()
  const [path, setPath] = useState(() => rotaAtualPath())
  const ultimoRedirect = useRef('')

  useEffect(() => {
    const atualizar = () => setPath(rotaAtualPath())
    window.addEventListener('popstate', atualizar)
    window.addEventListener('mestral:navegar', atualizar)
    return () => {
      window.removeEventListener('popstate', atualizar)
      window.removeEventListener('mestral:navegar', atualizar)
    }
  }, [])

  const rota = useMemo(() => {
    const u = new URL(path, window.location.origin)
    return casarRota(u.pathname, u.search)
  }, [path])

  const red = useMemo(() => {
    if (auth.carregando) return null
    return checarAcesso(rota, {
      setupRequired: auth.setupRequired,
      user: auth.user,
      campanhas: (auth.campanhas || []).map((c) => ({ id: c.id, role: c.role })),
    })
  }, [rota, auth.carregando, auth.setupRequired, auth.user, auth.campanhas])

  useEffect(() => {
    if (!red) return
    const chave = red.para
    if (ultimoRedirect.current === chave) return
    ultimoRedirect.current = chave
    if (red.aviso) toast(red.aviso.texto || '', { titulo: red.aviso.titulo, tipo: red.aviso.tipo || 'aviso' })
    navegar(red.para, { substituir: true })
    setTimeout(() => { ultimoRedirect.current = '' }, 400)
  }, [red, toast])

  useEffect(() => {
    window.scrollTo(0, 0)
    const feed = document.getElementById('feed-mesa')
    if (feed) feed.scrollTop = feed.scrollHeight
    const titulos = {
      raiz: '', 'primeiro-acesso': 'Primeiro acesso', entrar: 'Entrar', 'redefinir-senha': 'Redefinir senha',
      convite: 'Convite', 'convite-aceitar': 'Aceitar convite', licenca: 'Licença e créditos',
      campanhas: 'Minhas campanhas', importar: 'Importar campanha', 'nao-encontrada': 'Não encontrada',
      'campanha-shell': (rota.aba || '') + (rota.sub ? ' · ' + rota.sub : ''),
    }
    const t = titulos[rota.nome] || ''
    document.title = (t ? t + ' · ' : '') + 'Mestral RPG'
    if (rota.nome === 'campanha-shell' && rota.aba && rota.aba !== 'ajuda') {
      try { sessionStorage.setItem('mestral.ajuda.origem', rota.aba) } catch { /* ignora */ }
    }
  }, [path, rota])

  useEffect(() => {
    informarEscopo(auth.user?.id || '')
  }, [auth.user?.id])

  useEffect(() => {
    function naoAutorizado() {
      if (!auth.user) return
      auth.definirUsuario(null)
      toast('Sua sessão expirou.', { titulo: 'Sua sessão expirou.', tipo: 'info' })
      navegar('/entrar?motivo=sessao', { substituir: true })
    }
    window.addEventListener('mestral:nao-autorizado', naoAutorizado)
    return () => window.removeEventListener('mestral:nao-autorizado', naoAutorizado)
  }, [auth, toast])

  if (auth.carregando) {
    return (
      <div className="app app--publica" aria-busy="true">
        <main className="pub-corpo" id="conteudo"><div className="pub-col"><div className="ms-esqueleto-lista" role="status" aria-label="Carregando o Mestral"><div className="ms-esqueleto-lista__linha"><div><span className="ms-esqueleto ms-esqueleto--titulo"></span><span className="ms-esqueleto ms-esqueleto--texto"></span></div></div></div></div></main>
      </div>
    )
  }
  if (red) return null
  if (auth.erro && rota.nome === 'raiz') {
    return <PrimeiroAcesso />
  }

  switch (rota.nome) {
    case 'raiz': return <NaoEncontrada />
    case 'primeiro-acesso': return <PrimeiroAcesso />
    case 'entrar': return <Entrar query={rota.query} />
    case 'redefinir-senha': return <RedefinirSenha query={rota.query} />
    case 'convite': return <Convite token={rota.params.token} />
    case 'convite-aceitar': return <ConviteAceitar token={rota.params.token} />
    case 'licenca': return <Licenca />
    case 'campanhas': return <Campanhas />
    case 'importar': return <Importar />
    case 'campanha-shell':
      return (
        <CampaignProvider key={rota.cid} cid={rota.cid}>
          <TelaCampanha rota={rota} />
        </CampaignProvider>
      )
    default: return <NaoEncontrada />
  }
}
