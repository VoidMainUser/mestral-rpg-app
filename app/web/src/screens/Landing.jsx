import { PublicShell } from '../components/Shells.jsx'
import { Icon, Link } from '../components/ui.jsx'
import { useAuth } from '../context/AuthContext.jsx'

/* H1/H2 · L-01 — landing pública `/` (deslogado). Logado → Mesa/campanhas (router). */

const BLOCOS = [
  { t: 'Mesa ao vivo', x: 'Chat e rolagem em tempo real. Você rola em 1 toque e todo mundo vê a mesma expressão, os dados e o total — na hora, e fica registrado no feed.' },
  { t: 'Ficha que faz as contas', x: 'Fichas de D&D 5e 2024: CA, PV, iniciativa e perícias saem calculados. Comece por um modelo de personagem e role a perícia em 1 toque direto da ficha.' },
  { t: 'Regra à mão e NPCs da mesa', x: 'Magias, monstros, itens mágicos, equipamentos, classes e mais: 1.326 registros do SRD 5.2.1 no catálogo. NPCs da mesa com o que o mestre publicou; as notas dele ficam só com ele.' },
  { t: 'Sem sinal, a mesa continua', x: 'Instale na tela inicial. O que já carregou continua legível sem conexão; mensagens e rolagens esperam o sinal e sobem quando a internet voltar.' },
]

export function Landing() {
  const auth = useAuth()
  const offline = auth.online === false
  return (
    <PublicShell largo>
      {offline ? (
        <div className="ms-alerta ms-alerta--info ms-alerta--status" role="status">
          <Icon n="info" s={20} />
          <div className="ms-alerta__corpo"><p className="ms-alerta__texto ms-alerta__texto--unico">Você está sem conexão. Esta página abre offline; criar conta e entrar precisam de internet.</p></div>
        </div>
      ) : null}
      {auth.erro && !auth.offlineBoot ? (
        <div className="ms-alerta" role="alert">
          <Icon n="alerta" s={20} />
          <div className="ms-alerta__corpo">
            <p className="ms-alerta__texto ms-alerta__texto--unico">Não consegui falar com o servidor agora. Tente de novo em instantes.</p>
            <div className="ms-alerta__acao"><button type="button" className="ms-btn ms-btn--secundario" onClick={() => auth.recarregar()}>Tentar de novo</button></div>
          </div>
        </div>
      ) : null}

      <section className="ln-hero" aria-labelledby="ln-titulo">
        <p className="ap-kicker">D&amp;D 5e 2024 · SRD 5.2.1</p>
        <div className="ln-hero__marca">
          <svg className="ln-hero__dado" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-dado"></use></svg>
          <h1 className="ln-hero__titulo" id="ln-titulo" tabIndex={-1}>Mestral RPG</h1>
        </div>
        <p className="ln-hero__frase">A mesa do seu grupo de D&amp;D 5e 2024, no celular: chat e rolagem em tempo real, fichas que se calculam sozinhas.</p>
        <div className="ln-acoes">
          <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/criar-conta">Criar conta</Link>
          <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/entrar">Entrar</Link>
        </div>
        <p className="ln-convite">Recebeu um convite? Abra o link que chegou no seu e-mail.</p>
      </section>

      <section className="ln-bloco" aria-labelledby="ln-oque">
        <h2 className="ln-h2" id="ln-oque">O que tem na mesa</h2>
        <div className="ln-grade">
          {BLOCOS.map((b) => (
            <article className="ms-cartao ln-card" key={b.t}>
              <h3 className="ln-card__t">{b.t}</h3>
              <p className="ln-card__x">{b.x}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ln-fecho" aria-labelledby="ln-comece">
        <h2 className="ln-h2" id="ln-comece">Comece a sua mesa</h2>
        <div className="ln-acoes">
          <Link className="ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco" to="/criar-conta">Criar conta</Link>
          <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/entrar">Entrar</Link>
        </div>
      </section>

      <footer className="ln-rodape">
        <div className="entrar-links ln-rodape__links">
          <Link to="/licenca">Licença e créditos</Link>
          <Link to="/privacidade">Privacidade</Link>
          <Link to="/termos">Termos</Link>
        </div>
        <p className="ap-note">Mestral RPG · D&amp;D 5e 2024 (SRD 5.2.1, CC BY 4.0). Não afiliado à Wizards of the Coast.</p>
      </footer>
    </PublicShell>
  )
}
