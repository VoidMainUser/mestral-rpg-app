import { useEffect, useId, useRef, useState } from 'react'
import { Icon, Link } from './ui.jsx'
import { BotaoTema } from './Shells.jsx'

/* Componentes do auth v2 (ux\14-auth-ui C24–C32 + extensões E2/G2/M2).
   Um só DOM nos dois viewports (360 plano / ≥720 cartão via @container em auth.css). */

export function AuthShell({ kicker, titulo, apoio, children, rodape = true, largo, antes, depois }) {
  const h1Ref = useRef(null)
  useEffect(() => {
    const el = h1Ref.current
    if (el && typeof el.focus === 'function') {
      /* IB5/REV16-06 + FIX-IB5/REV18-05: foco programático no h1 para o leitor de
         tela anunciar a tela. Se o anel aparece no load depende da heurística de
         modalidade do navegador (não de `focusVisible` em focus(), que é opção
         experimental sem efeito neste Chromium); `:focus-visible` em auth.css
         garante o anel quando o foco vem do teclado. */
      try { el.focus({ preventScroll: true }) } catch { /* ignora */ }
    }
  }, [titulo])
  return (
    <div className="ms-auth">
      <a className="ms-skip-link" href="#conteudo">Pular para o conteúdo</a>
      <header className="ms-auth-topo">
        <Link className="ms-auth-topo__marca" to="/" aria-label="Mestral — início">
          <svg className="ms-auth-topo__simbolo" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-dado"></use></svg>
          <span className="ms-auth-topo__nome">Mestral</span>
        </Link>
        <BotaoTema />
      </header>
      <main className="ms-auth__principal" id="conteudo" tabIndex={-1}>
        <div className={'ms-auth__cartao' + (largo ? ' ms-auth__cartao--largo' : '')}>
          <span className="ms-auth__marca" aria-hidden="true">
            <svg className="ms-auth__marca-simbolo" viewBox="0 0 24 24" focusable="false"><use href="#i-dado"></use></svg>
            <span className="ms-auth__marca-nome">Mestral</span>
          </span>
          {antes}
          <div className="ms-auth__cabeca">
            {kicker ? <p className="ms-auth__kicker">{kicker}</p> : null}
            <h1 className="ms-auth__titulo" ref={h1Ref} tabIndex={-1}>{titulo}</h1>
            {apoio ? <p className="ms-auth__apoio">{apoio}</p> : null}
          </div>
          {children}
          {depois}
        </div>
        {rodape ? (
          <p className="ms-auth__rodape">
            <Link className="ms-btn-link ms-btn-link--sm" to="/licenca">Licença e créditos</Link>
          </p>
        ) : null}
      </main>
    </div>
  )
}

export function AlertaAuth({ tipo = 'erro', titulo, texto, children, foco = true, tom, icone, role, className }) {
  const ref = useRef(null)
  const chave = String(titulo || '') + '|' + String(texto || '')
  useEffect(() => {
    if (tipo !== 'erro' || !foco) return
    const el = ref.current
    if (el && typeof el.focus === 'function') { try { el.focus({ preventScroll: true }) } catch { /* ignora */ } }
  }, [chave, tipo, foco])
  const variante = tom || (tipo === 'info' ? 'info' : tipo === 'sucesso' ? 'sucesso' : tipo === 'aviso' ? 'aviso' : '')
  const ic = icone || (tipo === 'info' ? 'info' : tipo === 'sucesso' ? 'check' : 'alerta')
  const r = role || (tipo === 'erro' || tipo === 'aviso' ? 'alert' : 'status')
  return (
    <div
      ref={ref}
      className={'ms-alerta ms-alerta--auth' + (variante ? ' ms-alerta--' + variante : '') + ' ms-alerta--status' + (className ? ' ' + className : '')}
      role={r}
      aria-atomic="true"
      tabIndex={r === 'alert' ? -1 : undefined}
    >
      <Icon n={ic} s={20} />
      <div className="ms-alerta__corpo">
        {titulo ? <p className="ms-alerta__titulo">{titulo}</p> : null}
        {texto ? <p className={'ms-alerta__texto' + (!titulo ? ' ms-alerta__texto--unico' : '')}>{texto}</p> : null}
        {children ? <div className="ms-alerta__acao">{children}</div> : null}
      </div>
    </div>
  )
}

export function StatusBanner({ tipo = 'info', titulo, texto, children, compacto }) {
  const variante = tipo === 'sucesso' ? 'sucesso' : tipo === 'aviso' ? 'aviso' : tipo === 'erro' ? '' : 'info'
  const ic = tipo === 'sucesso' ? 'check' : tipo === 'aviso' || tipo === 'erro' ? 'alerta' : 'info'
  return (
    <div className={'ms-alerta ms-alerta--auth ms-alerta--status' + (variante ? ' ms-alerta--' + variante : '') + (compacto ? ' ms-alerta--compacto' : '')} role="status" aria-live="polite" aria-atomic="true">
      <Icon n={ic} s={20} />
      <div className="ms-alerta__corpo">
        {titulo ? <p className="ms-alerta__titulo">{titulo}</p> : null}
        {texto ? <p className={'ms-alerta__texto' + (!titulo ? ' ms-alerta__texto--unico' : '')}>{texto}</p> : null}
        {children ? <div className="ms-alerta__acao">{children}</div> : null}
      </div>
    </div>
  )
}

const G_LOGO = (
  <svg className="ms-btn-google__g" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path className="g-azul" d="M43.6 20.5H24v7.9h11.3c-.5 2.6-2 4.8-4.2 6.3l6.8 5.2c4-3.7 6.3-9.1 6.3-15.5 0-1.4-.1-2.7-.4-3.9z" />
    <path className="g-verde" d="M24 44c5.8 0 10.7-1.9 14.2-5.2l-6.8-5.2c-1.9 1.3-4.3 2-7.4 2-5.7 0-10.5-3.8-12.2-9l-7 5.4C8.3 39.4 15.5 44 24 44z" />
    <path className="g-amarelo" d="M11.8 26.6c-.4-1.3-.7-2.7-.7-4.6s.2-3.3.7-4.6l-7-5.4C3.3 15.1 2.2 19.4 2.2 22s1.1 6.9 2.6 10z" />
    <path className="g-vermelho" d="M45.2 10.4l-6.8 5.2c1.9 1.3 3.1 3.2 3.1 6.4 0 4.4-1.4 7.6-4.1 9.9l6.8 5.2C47.8 33.5 49 28.2 49 24c0-5-1.3-9.6-3.8-13.6z" />
  </svg>
)

export function BotaoGoogle({ onClick, ocupado, disabled, rotulo = 'Continuar com o Google', children = rotulo }) {
  return (
    <button
      type="button"
      className={'ms-btn-google' + (ocupado ? ' is-carregando' : '')}
      onClick={onClick}
      disabled={disabled || ocupado}
      aria-busy={ocupado ? 'true' : undefined}
      aria-label={ocupado ? undefined : rotulo}
    >
      {G_LOGO}
      {ocupado ? 'Abrindo o Google…' : children}
    </button>
  )
}

export function CampoSenha({
  id, rotulo, name, value, onChange, autoComplete = 'current-password', dica, erro, disabled,
  minLength, maxLength, autoFocus, required, requisitos, enterKeyHint, ajudaSenha, entradaRef,
}) {
  const autoId = useId()
  const cid = id || ('campo-' + autoId.replace(/[^a-zA-Z0-9_-]/g, ''))
  const [mostrar, setMostrar] = useState(false)
  const descId = (cid + '-desc')
  const erroId = (cid + '-erro')
  const ajuda = ajudaSenha || dica || (requisitos ? 'Pelo menos 10 caracteres. Pode ser uma frase.' : '')
  const descrito = [ajuda ? descId : null, erro ? erroId : null].filter(Boolean).join(' ')
  return (
    <div className={'ms-campo ms-campo-senha' + (erro ? ' ms-campo--erro' : '')}>
      <label className="ms-campo__rotulo" htmlFor={cid}>{rotulo}</label>
      <div className="ms-campo__controle">
        <input
          id={cid}
          ref={entradaRef}
          className="ms-campo__entrada"
          name={name}
          type={mostrar ? 'text' : 'password'}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={maxLength}
          enterKeyHint={enterKeyHint}
          required={required}
          disabled={disabled}
          value={value}
          onChange={onChange}
          autoFocus={autoFocus}
          aria-invalid={erro ? 'true' : undefined}
          aria-describedby={descrito || undefined}
        />
        <button
          type="button"
          className="ms-campo-senha__alternar"
          onClick={() => setMostrar((m) => !m)}
          aria-label={mostrar ? 'Ocultar senha' : 'Mostrar senha'}
          aria-pressed={mostrar ? 'true' : 'false'}
          aria-controls={cid}
          disabled={disabled}
        >
          {mostrar ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
      {ajuda ? <span className="ms-campo__dica" id={descId}>{ajuda}</span> : null}
      {requisitos ? (
        <div className="ms-auth__req" aria-live="off">
          <ul className="ms-req-senha" aria-label="Requisitos da senha">
            <li className={'ms-req-senha__item' + (String(value || '').length >= 10 ? ' is-ok' : '')}>
              <svg className="ms-req-senha__icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href={String(value || '').length >= 10 ? '#i-check' : '#i-circulo'}></use></svg>
              <span>Pelo menos 10 caracteres.</span>
            </li>
          </ul>
        </div>
      ) : null}
      {erro ? <span className="ms-campo__erro" role="alert" id={erroId}><Icon n="alerta" s={16} />{erro}</span> : null}
    </div>
  )
}

export function BotaoEnviar({ ocupado, rotulo, textoOcupado, className, disabled, onClick, type = 'submit' }) {
  return (
    <button
      type={type}
      className={'ms-btn ms-btn--primario ms-btn--48 ms-btn--bloco' + (ocupado ? ' is-carregando' : '') + (className ? ' ' + className : '')}
      disabled={disabled || ocupado}
      aria-busy={ocupado ? 'true' : undefined}
      onClick={onClick}
    >
      {ocupado ? (
        <>
          <span className="ms-sr">{rotulo}</span>
          <span className="ms-auth__enviando"><span className="ms-girando" aria-hidden="true"></span>{textoOcupado || 'Enviando…'}</span>
        </>
      ) : rotulo}
    </button>
  )
}

/* Fieldset de campo simples com aria (reaproveita o padrão .ms-campo do DS). */
export function CampoTexto({ id, rotulo, erro, dica, children }) {
  const autoId = useId()
  const cid = id || ('campo-' + autoId.replace(/[^a-zA-Z0-9_-]/g, ''))
  const descritos = [dica ? cid + '-desc' : null, erro ? cid + '-erro' : null].filter(Boolean)
  return (
    <div className={'ms-campo' + (erro ? ' ms-campo--erro' : '')}>
      <label className="ms-campo__rotulo" htmlFor={cid}>{rotulo}</label>
      <div className="ms-campo__controle">
        {typeof children === 'function' ? children({ id: cid, 'aria-invalid': erro ? 'true' : undefined, 'aria-describedby': descritos.length ? descritos.join(' ') : undefined }) : children}
      </div>
      {dica ? <span className="ms-campo__dica" id={cid + '-desc'}>{dica}</span> : null}
      {erro ? <span className="ms-campo__erro" role="alert" id={cid + '-erro'}><Icon n="alerta" s={16} />{erro}</span> : null}
    </div>
  )
}

/* Espera de 429 (Retry-After): conta em segundos e libera o botão ao zerar (C31). */
export function useEspera() {
  const [espera, setEspera] = useState(0)
  useEffect(() => {
    if (espera <= 0) return undefined
    const t = setTimeout(() => setEspera((s) => (s <= 1 ? 0 : s - 1)), 1000)
    return () => clearTimeout(t)
  }, [espera])
  return [espera, (n) => setEspera(Math.max(0, Math.min(600, Math.ceil(Number(n) || 60))))]
}

export function emailFormato(valor) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(valor || '').trim())
}

export function errosDeCampoEmail(email, { vazio = 'Digite seu e-mail.', formato = 'Use um e-mail como nome@exemplo.com.' } = {}) {
  if (!String(email || '').trim()) return vazio
  if (!emailFormato(email)) return formato
  return ''
}

export function mensagemRede(tipo = 'geral') {
  const map = {
    entrar: 'Não consegui falar com o servidor agora. Tente de novo em instantes.',
    criar: 'Não consegui criar sua conta agora. Tente de novo em instantes.',
    enviar: 'Não consegui enviar o link agora. Tente de novo em instantes.',
    salvar: 'Não consegui salvar a nova senha agora. Tente de novo em instantes.',
    confirmar: 'Não consegui confirmar seu e-mail agora.',
    geral: 'Não consegui falar com o servidor agora. Tente de novo em instantes.',
  }
  return map[tipo] || map.geral
}

export function mensagem429(err) {
  const n = err && err.retryAfter ? err.retryAfter : 60
  return 'Muitas tentativas. Aguarde ' + n + ' s e tente de novo.'
}
