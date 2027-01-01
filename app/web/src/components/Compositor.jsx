import { Icon } from './ui.jsx'

/* Compositor de 2 linhas (A11/R-14: «Rolar» é a única ação primária amarela; Enviar é secundário 44 px). */
export function exprRotulo(expr) {
  if (/kh1/.test(expr)) return 'Vantagem ▾'
  if (/kl1/.test(expr)) return 'Desvantagem ▾'
  return expr + ' ▾'
}
export function exprAria(expr) {
  if (/kh1/.test(expr)) return 'Expressão: 2d20kh1 (vantagem)'
  if (/kl1/.test(expr)) return 'Expressão: 2d20kl1 (desvantagem)'
  return 'Expressão: ' + expr
}
export function nomeDestino(destinos, dest) {
  const o = (destinos || []).find((x) => x.id === dest)
  return o ? o.nome : 'a mesa'
}

export function Compositor({
  gm,
  destinos,
  dest = 'mesa',
  onAbrirDest,
  texto = '',
  onTexto,
  onEnviar,
  expr = '1d20',
  onAbrirExpr,
  cd = null,
  onAbrirCd,
  privada = false,
  onTogglePrivada,
  onRolar,
  filaCount = 0,
}) {
  const destNome = nomeDestino(destinos, dest)
  const sussurro = dest !== 'mesa'
  return (
    <div className={'ms-compositor mesa-comp' + (sussurro ? ' mesa-comp--sussurro' : '')} id="compositor" role="region" aria-label="Compositor da Mesa">
      {filaCount ? (
        <div className="ms-compositor__fila">
          <span className="ms-selo ms-selo--pendente">{filaCount} guardada{filaCount > 1 ? 's' : ''}</span>
          <span>Sem conexão — mensagens, sussurros e rolagens ficam na fila (até 50).</span>
        </div>
      ) : null}
      <form className="ms-compositor__linha" onSubmit={(e) => { e.preventDefault(); onEnviar && onEnviar() }} noValidate>
        {/* A11Y-02 (WCAG 2.5.3): o nome acessível começa pelo texto visível
            «Para: a mesa ▾» (no sussurro, contém «Para: … <nome>»). */}
        <button
          type="button"
          className={'ms-chip' + (sussurro ? ' ms-chip--ligado' : '')}
          onClick={onAbrirDest}
          aria-haspopup="dialog"
          aria-label={'Para: ' + (sussurro ? 'sussurro para ' + destNome : 'a mesa')}
        >
          {sussurro ? <Icon n="cadeado" s={16} /> : null}
          {sussurro ? 'Para: ' + destNome + ' ▾' : 'Para: a mesa ▾'}
        </button>
        <span className="ms-compositor__campo">
          <input
            className="ms-campo__entrada"
            id="msg-input"
            name="msg"
            type="text"
            value={texto}
            onChange={(e) => onTexto && onTexto(e.target.value)}
            placeholder={sussurro ? 'Sussurro para ' + destNome + ' — só vocês dois veem' : 'Escreva para a mesa…'}
            autoComplete="off"
            enterKeyHint="send"
            maxLength={2000}
            aria-label="Mensagem"
          />
        </span>
        <button type="submit" className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--icone" aria-label="Enviar mensagem">
          <Icon n="enviar" s={20} />
        </button>
      </form>
      {sussurro ? (
        <p className="ms-compositor__dica"><Icon n="cadeado" s={13} /> Só você e {destNome} veem este sussurro · expira em ~30 dias e não vai para o backup.</p>
      ) : null}
      <div className="ms-compositor__linha">
        <button
          type="button"
          className="ms-chip ms-chip--mono"
          onClick={onAbrirExpr}
          aria-haspopup="dialog"
          aria-label={exprAria(expr) + '; abrir para mudar'}
        >
          {exprRotulo(expr)}
        </button>
        <button type="button" className="ms-btn ms-btn--primario ms-btn--48 ap-rolar-btn" onClick={onRolar}>
          Rolar
        </button>
        <button
          type="button"
          className={'ms-chip' + (cd != null ? ' ms-chip--ligado' : '')}
          onClick={onAbrirCd}
          aria-haspopup="dialog"
          aria-label={'CD: ' + (cd != null ? cd : 'sem CD') + '; abrir para mudar'}
        >
          CD {cd != null ? cd : '—'}
        </button>
        {gm ? (
          <button
            type="button"
            className={'ms-chip' + (privada ? ' ms-chip--ligado' : '')}
            onClick={onTogglePrivada}
            aria-pressed={privada ? 'true' : 'false'}
            aria-label={'Rolagem privada: ' + (privada ? 'ligada' : 'desligada')}
          >
            <Icon n="cadeado" s={16} />Privada
          </button>
        ) : null}
      </div>
      <p className="ms-compositor__dica ms-dica-desktop">Enter envia · toque em Rolar para rolar 1d20</p>
    </div>
  )
}
