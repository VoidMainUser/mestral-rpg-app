import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { casarRota, checarAcesso, navegar, rotaAtualPath } from './router.js'
import { useAuth } from './context/AuthContext.jsx'
import { CampaignProvider, useCampanha } from './context/CampaignContext.jsx'
import { useToast } from './components/ui.jsx'
import { AvisoAtualizacao } from './components/AvisoAtualizacao.jsx'
import { informarEscopo } from './pwa.js'

const TITULO_LANDING = 'Mestral RPG — sua mesa de D&D 5e 2024 ao vivo'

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
const Landing = lazyNamed(() => import('./screens/Landing.jsx'), 'Landing')
const Entrar = lazyNamed(() => import('./screens/Auth.jsx'), 'Entrar')
const CriarConta = lazyNamed(() => import('./screens/Auth.jsx'), 'CriarConta')
const CriarContaEnviado = lazyNamed(() => import('./screens/Auth.jsx'), 'CriarContaEnviado')
const EsqueciSenha = lazyNamed(() => import('./screens/Auth.jsx'), 'EsqueciSenha')
const EsqueciSenhaEnviado = lazyNamed(() => import('./screens/Auth.jsx'), 'EsqueciSenhaEnviado')
const ConfirmarEmail = lazyNamed(() => import('./screens/Auth.jsx'), 'ConfirmarEmail')
const RedefinirSenha = lazyNamed(() => import('./screens/Auth.jsx'), 'RedefinirSenha')
const TrocarSenha = lazyNamed(() => import('./screens/Auth.jsx'), 'TrocarSenha')
const Conta = lazyNamed(() => import('./screens/Conta.jsx'), 'Conta')
const DefinirSenha = lazyNamed(() => import('./screens/Conta.jsx'), 'DefinirSenha')
const ExcluirConta = lazyNamed(() => import('./screens/Conta.jsx'), 'ExcluirConta')
const ContaExcluida = lazyNamed(() => import('./screens/Conta.jsx'), 'ContaExcluida')
const Convite = lazyNamed(() => import('./screens/Publicas.jsx'), 'Convite')
const ConviteAceitar = lazyNamed(() => import('./screens/Publicas.jsx'), 'ConviteAceitar')
const Licenca = lazyNamed(() => import('./screens/Publicas.jsx'), 'Licenca')
const Campanhas = lazyNamed(() => import('./screens/Publicas.jsx'), 'Campanhas')
const Importar = lazyNamed(() => import('./screens/Publicas.jsx'), 'Importar')
const NaoEncontrada = lazyNamed(() => import('./screens/Publicas.jsx'), 'NaoEncontrada')
const Privacidade = lazyNamed(() => import('./screens/Legais.jsx'), 'Privacidade')
const Termos = lazyNamed(() => import('./screens/Legais.jsx'), 'Termos')
const Documentos = lazyNamed(() => import('./screens/Legais.jsx'), 'Documentos')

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
      sessaoExpirada: !!auth.sessaoExpirada,
      campanhas: (auth.campanhas || []).map((c) => ({ id: c.id, role: c.role, status: c.status })),
    })
  }, [rota, auth.carregando, auth.setupRequired, auth.user, auth.campanhas, auth.sessaoExpirada])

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
    // FIX-IB5/REV18-01 (R-06): zerar o scroller do shell ao trocar de rota. Telas
    // irmãs que reutilizam o mesmo componente (ex.: /caderno/notas/:nid →
    // /caderno/notas/:nid/editar, mesma key) não remontam e herdavam o scrollTop.
    document.querySelectorAll('main#conteudo').forEach((el) => { el.scrollTop = 0 })
    const feed = document.getElementById('feed-mesa')
    if (feed) feed.scrollTop = feed.scrollHeight
    const titulos = {
      raiz: '', entrar: 'Entrar', 'criar-conta': 'Criar conta', 'criar-conta-enviado': 'Verifique seu e-mail',
      'esqueci-senha': 'Esqueci minha senha', 'esqueci-senha-enviado': 'Verifique seu e-mail',
      'confirmar-email': 'Confirmar e-mail', 'redefinir-senha': 'Redefinir senha', 'trocar-senha': 'Trocar senha',
      conta: 'Sua conta', 'conta-definir-senha': 'Definir senha', 'conta-excluir': 'Excluir minha conta', 'conta-excluida': 'Conta excluída',
      convite: 'Convite', 'convite-aceitar': 'Aceitar convite', licenca: 'Licença e créditos',
      privacidade: 'Política de Privacidade', termos: 'Termos de Serviço', documentos: 'Documentos',
      campanhas: 'Minhas campanhas', importar: 'Importar campanha', 'nao-encontrada': 'Não encontrada',
      'campanha-shell': (rota.aba || '') + (rota.sub ? ' · ' + rota.sub : ''),
    }
    const t = rota.nome === 'raiz' ? TITULO_LANDING : (titulos[rota.nome] || '')
    document.title = rota.nome === 'raiz' ? TITULO_LANDING : ((t ? t + ' · ' : '') + 'Mestral RPG')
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
        <main className="pub-corpo" id="conteudo"><div className="pub-col"><div className="ms-esqueleto-lista" role="status" aria-label="Abrindo o Mestral"><div className="ms-esqueleto-lista__linha"><div><span className="ms-esqueleto ms-esqueleto--titulo"></span><span className="ms-esqueleto ms-esqueleto--texto"></span></div></div></div></div></main>
      </div>
    )
  }
  if (red) return null

  const conteudo = (() => {
    switch (rota.nome) {
      case 'raiz': return <Landing />
      case 'entrar': return <Entrar query={rota.query} />
      case 'criar-conta': return <CriarConta />
      case 'criar-conta-enviado': return <CriarContaEnviado />
      case 'esqueci-senha': return <EsqueciSenha />
      case 'esqueci-senha-enviado': return <EsqueciSenhaEnviado />
      case 'confirmar-email': return <ConfirmarEmail query={rota.query} />
      case 'redefinir-senha': return <RedefinirSenha query={rota.query} />
      case 'trocar-senha': return <TrocarSenha />
      case 'conta': return <Conta />
      case 'conta-definir-senha': return <DefinirSenha />
      case 'conta-excluir': return <ExcluirConta />
      case 'conta-excluida': return <ContaExcluida />
      case 'convite': return <Convite token={rota.params.token || ''} />
      case 'convite-aceitar': return <ConviteAceitar token={rota.params.token || ''} />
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
