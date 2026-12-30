import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { casarRota, checarAcesso, navegar, rotaAtualPath } from './router.js'
import { useAuth } from './context/AuthContext.jsx'
import { CampaignProvider, useCampanha } from './context/CampaignContext.jsx'
import { useToast } from './components/ui.jsx'
import { AvisoAtualizacao } from './components/AvisoAtualizacao.jsx'
import { informarEscopo } from './pwa.js'

/* R2-17: code-splitting por tela (dynamic import) — o chunk inicial fica abaixo de 500 kB;
   o service worker precacheia todos os chunks do dist (funciona offline). */
const lazyNamed = (loader, nome) => lazy(() => loader().then((m) => ({ default: m[nome] })))
const Mesa = lazyNamed(() => import('./screens/Mesa.jsx'), 'Mesa')
const FichaLista = lazyNamed(() => import('./screens/Ficha.jsx'), 'FichaLista')
const FichaFolha = lazyNamed(() => import('./screens/Ficha.jsx'), 'FichaFolha')
const FichaNovo = lazyNamed(() => import('./screens/FichaForm.jsx'), 'FichaNovo')
const FichaEditar = lazyNamed(() => import('./screens/FichaForm.jsx'), 'FichaEditar')
const Combate = lazyNamed(() => import('./screens/Combate.jsx'), 'Combate')
const CombateIniciar = lazyNamed(() => import('./screens/Combate.jsx'), 'CombateIniciar')
const NotasLista = lazyNamed(() => import('./screens/Caderno.jsx'), 'NotasLista')
const NotaEditor = lazyNamed(() => import('./screens/Caderno.jsx'), 'NotaEditor')
const NotaLeitura = lazyNamed(() => import('./screens/Caderno.jsx'), 'NotaLeitura')
const SessoesLista = lazyNamed(() => import('./screens/Caderno.jsx'), 'SessoesLista')
const SessaoForm = lazyNamed(() => import('./screens/Caderno.jsx'), 'SessaoForm')
const SessaoDetalhe = lazyNamed(() => import('./screens/Caderno.jsx'), 'SessaoDetalhe')
const Catalogo = lazyNamed(() => import('./screens/Biblioteca.jsx'), 'Catalogo')
const RegistroCatalogo = lazyNamed(() => import('./screens/Biblioteca.jsx'), 'RegistroCatalogo')
const NpcsDaMesa = lazyNamed(() => import('./screens/Biblioteca.jsx'), 'NpcsDaMesa')
const NpcMesaLeitor = lazyNamed(() => import('./screens/Biblioteca.jsx'), 'NpcMesaLeitor')
const MinhaBiblioteca = lazyNamed(() => import('./screens/Biblioteca.jsx'), 'MinhaBiblioteca')
const NpcDetalhe = lazyNamed(() => import('./screens/Biblioteca.jsx'), 'NpcDetalhe')
const NpcEditor = lazyNamed(() => import('./screens/Biblioteca.jsx'), 'NpcEditor')
const Membros = lazyNamed(() => import('./screens/Campanha.jsx'), 'Membros')
const Convites = lazyNamed(() => import('./screens/Campanha.jsx'), 'Convites')
const Ajustes = lazyNamed(() => import('./screens/Campanha.jsx'), 'Ajustes')
const Ajuda = lazyNamed(() => import('./screens/Ajuda.jsx'), 'Ajuda')
const PrimeiroAcesso = lazyNamed(() => import('./screens/Publicas.jsx'), 'PrimeiroAcesso')
const Entrar = lazyNamed(() => import('./screens/Publicas.jsx'), 'Entrar')
const TrocarSenha = lazyNamed(() => import('./screens/Publicas.jsx'), 'TrocarSenha')
const Convite = lazyNamed(() => import('./screens/Publicas.jsx'), 'Convite')
const ConviteAceitar = lazyNamed(() => import('./screens/Publicas.jsx'), 'ConviteAceitar')
const Licenca = lazyNamed(() => import('./screens/Publicas.jsx'), 'Licenca')
const Privacidade = lazyNamed(() => import('./screens/Legais.jsx'), 'Privacidade')
const Termos = lazyNamed(() => import('./screens/Legais.jsx'), 'Termos')
const Documentos = lazyNamed(() => import('./screens/Legais.jsx'), 'Documentos')
const Campanhas = lazyNamed(() => import('./screens/Publicas.jsx'), 'Campanhas')
const Importar = lazyNamed(() => import('./screens/Publicas.jsx'), 'Importar')
const NaoEncontrada = lazyNamed(() => import('./screens/Publicas.jsx'), 'NaoEncontrada')

function CarregandoTela() {
  return (
    <div className="pub-col">
      <div className="ms-esqueleto-lista" role="status" aria-label="Carregando a tela">
        <div className="ms-esqueleto-lista__linha"><div><span className="ms-esqueleto ms-esqueleto--titulo"></span><span className="ms-esqueleto ms-esqueleto--texto"></span></div></div>
      </div>
    </div>
  )
}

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
      raiz: '', 'primeiro-acesso': 'Primeiro acesso', entrar: 'Entrar', 'redefinir-senha': 'Trocar senha',
      convite: 'Convite', 'convite-aceitar': 'Aceitar convite', licenca: 'Licença e créditos',
      privacidade: 'Política de Privacidade', termos: 'Termos de Serviço', documentos: 'Documentos',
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

  if (auth.carregando) {
    return (
      <div className="app app--publica" aria-busy="true">
        <main className="pub-corpo" id="conteudo"><div className="pub-col"><div className="ms-esqueleto-lista" role="status" aria-label="Carregando o Mestral"><div className="ms-esqueleto-lista__linha"><div><span className="ms-esqueleto ms-esqueleto--titulo"></span><span className="ms-esqueleto ms-esqueleto--texto"></span></div></div></div></div></main>
      </div>
    )
  }
  if (red) return null
  if (auth.erro && rota.nome === 'raiz') {
    return <Suspense fallback={<CarregandoTela />}><PrimeiroAcesso /></Suspense>
  }

  const conteudo = (() => {
    switch (rota.nome) {
      case 'raiz': return <NaoEncontrada />
      case 'primeiro-acesso': return <PrimeiroAcesso />
      case 'entrar': return <Entrar query={rota.query} />
      case 'redefinir-senha': return <TrocarSenha />
      case 'convite': return <Convite token={rota.params.token} />
      case 'convite-aceitar': return <ConviteAceitar token={rota.params.token} />
      case 'licenca': return <Licenca />
      case 'privacidade': return <Privacidade />
      case 'termos': return <Termos />
      case 'documentos': return <Documentos />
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
  })()
  return (
    <>
      <Suspense fallback={<CarregandoTela />}>{conteudo}</Suspense>
      {/* fora da campanha (que já tem o banner no topo) o aviso de nova versão é este */}
      {rota.nome !== 'campanha-shell' ? <AvisoAtualizacao /> : null}
    </>
  )
}
