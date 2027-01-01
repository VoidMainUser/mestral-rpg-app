import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import { ToastProvider } from './components/ui.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { App } from './App.jsx'
import { aplicarTema, lerTemaSalvo } from './theme.js'
import { registrarPWA } from './pwa.js'
import { sincronizarAlturaVisivel } from './viewport.js'

/* espelho do /tema.js do <head> (antes do paint): garante o tema também em dev/HMR */
aplicarTema(lerTemaSalvo())
registrarPWA()
/* AJ-2: `--vvh` segue a ÁREA VISÍVEL (visualViewport), não só a viewport de
   layout — com o teclado virtual aberto o app encolhe e o fim do scroller
   (ex.: botões de /conta/excluir) continua alcançável acima do teclado. */
sincronizarAlturaVisivel()

class LimiteErro extends Component {
  constructor(props) { super(props); this.state = { erro: null } }
  static getDerivedStateFromError(erro) { return { erro } }
  componentDidCatch(erro) { try { console.error('mestral: erro de render', erro) } catch { /* ignora */ } }
  render() {
    if (!this.state.erro) return this.props.children
    return (
      <div className="app app--publica">
        <main className="pub-corpo" id="conteudo">
          <div className="pub-col">
            <div className="ms-alerta" role="alert">
              <div className="ms-alerta__corpo">
                <p className="ms-alerta__titulo">Não consegui mostrar esta tela.</p>
                <p className="ms-alerta__texto">Recarregue a página; se persistir, avise o suporte com a mensagem abaixo.</p>
                <pre className="ap-nota nota-pre">{String(this.state.erro?.stack || this.state.erro)}</pre>
                <div className="ms-alerta__acao"><button type="button" className="ms-btn ms-btn--secundario" onClick={() => window.location.reload()}>Recarregar</button></div>
              </div>
            </div>
          </div>
        </main>
      </div>
    )
  }
}

const raiz = document.getElementById('app')
createRoot(raiz).render(
  <StrictMode>
    <LimiteErro>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </LimiteErro>
  </StrictMode>,
)
