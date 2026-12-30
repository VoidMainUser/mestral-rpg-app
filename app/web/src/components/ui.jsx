import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react'
import { navegar, rotaAtualPath } from '../router.js'

export function Icon({ n, s = 20 }) {
  return (
    <svg className="ms-icone" width={s} height={s} aria-hidden="true" focusable="false">
      <use href={'#i-' + n} />
    </svg>
  )
}

export function Link({ to, children, className, onClick, ...rest }) {
  function aoClicar(e) {
    if (onClick) onClick(e)
    if (e.defaultPrevented) return
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (rest.target === '_blank' || rest.download) return
    e.preventDefault()
    navegar(to)
  }
  return (
    <a href={to} className={className} onClick={aoClicar} {...rest}>
      {children}
    </a>
  )
}

export function Selo({ tipo = '', icone, children }) {
  return (
    <span className={'ms-selo ' + tipo}>
      {icone ? <Icon n={icone} s={13} /> : null}
      {children}
    </span>
  )
}

const CORES = ['', 'ms-participante--1', 'ms-participante--2', 'ms-participante--3', 'ms-participante--4', 'ms-participante--5', 'ms-participante--6']
export function corDe(id) {
  let h = 0
  for (const ch of String(id || '')) h = (h * 31 + ch.charCodeAt(0)) % 997
  return (h % 5) + 1
}

export function Avatar({ nome, cor, retrato, tamanho }) {
  const letra = (nome || '?').trim().charAt(0).toUpperCase()
  const clsCor = CORES[cor || 1]
  if (retrato) {
    return (
      <span className={'ms-avatar ms-avatar--foto ' + clsCor + (tamanho ? ' ms-avatar--' + tamanho : '')} aria-hidden="true">
        <img className="ms-avatar__foto" src={retrato} alt="" />
      </span>
    )
  }
  return (
    <span className={'ms-avatar ' + clsCor + (tamanho ? ' ms-avatar--' + tamanho : '')} aria-hidden="true">
      {letra}
    </span>
  )
}

export function Spinner() {
  return <span className="ms-girando" aria-hidden="true"></span>
}

export function EsqueletoLinhas({ n = 4, rotulo = 'Carregando' }) {
  return (
    <div className="ms-esqueleto-lista" role="status" aria-label={rotulo}>
      {Array.from({ length: n }).map((_, i) => (
        <div className="ms-esqueleto-lista__linha" key={i}>
          <div>
            <span className="ms-esqueleto ms-esqueleto--titulo"></span>
            <span className="ms-esqueleto ms-esqueleto--texto"></span>
          </div>
        </div>
      ))}
    </div>
  )
}

export function EsqueletoCartoes({ n = 3, rotulo = 'Carregando' }) {
  return (
    <div className="ms-esqueleto-lista" role="status" aria-label={rotulo}>
      {Array.from({ length: n }).map((_, i) => (
        <div className="ms-esqueleto-lista__linha" key={i}>
          <span className="ms-esqueleto ms-esqueleto--avatar"></span>
          <div>
            <span className="ms-esqueleto ms-esqueleto--titulo"></span>
            <span className="ms-esqueleto ms-esqueleto--texto"></span>
            <span className="ms-esqueleto ms-esqueleto--texto-2"></span>
            <span className="ms-esqueleto ms-esqueleto--curto"></span>
          </div>
        </div>
      ))}
    </div>
  )
}

export function BlocoErro({ titulo, texto, onTentar, extra }) {
  return (
    <div className="ms-alerta" role="alert">
      <Icon n="alerta" s={20} />
      <div className="ms-alerta__corpo">
        <p className="ms-alerta__titulo">{titulo}</p>
        <p className="ms-alerta__texto">{texto}</p>
        <div className="ms-alerta__acao">
          {onTentar ? (
            <button type="button" className="ms-btn ms-btn--secundario" onClick={onTentar}>
              Tentar de novo
            </button>
          ) : null}
          {extra}
        </div>
      </div>
    </div>
  )
}

export function Vazio({ icone, titulo, texto, children }) {
  return (
    <div className="ms-vazio">
      {icone ? (
        <span className="ms-vazio__icone" aria-hidden="true">
          <Icon n={icone} s={28} />
        </span>
      ) : null}
      <h2 className="ms-vazio__titulo">{titulo}</h2>
      <p className="ms-vazio__texto">{texto}</p>
      {children}
    </div>
  )
}

export function Aviso({ titulo, texto, tipo = '' }) {
  const ic = tipo === 'info' ? 'info' : tipo === 'sucesso' ? 'check' : 'alerta'
  return (
    <div className={'ms-alerta' + (tipo ? ' ms-alerta--' + tipo : '')} role={tipo === 'erro' || !tipo ? 'alert' : 'status'}>
      <Icon n={ic} s={20} />
      <div className="ms-alerta__corpo">
        <p className="ms-alerta__titulo">{titulo}</p>
        <p className="ms-alerta__texto">{texto}</p>
      </div>
    </div>
  )
}

export function SubAbas({ itens, ativo, grupo }) {
  const refs = useRef([])
  function teclado(e, i) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      let alvo = i
      if (e.key === 'ArrowRight') alvo = (i + 1) % itens.length
      if (e.key === 'ArrowLeft') alvo = (i - 1 + itens.length) % itens.length
      if (e.key === 'Home') alvo = 0
      if (e.key === 'End') alvo = itens.length - 1
      refs.current[alvo]?.focus()
      if (itens[alvo].href) navegar(itens[alvo].href)
    }
  }
  return (
    <div className="app-subabas">
      <div className="ms-subabas" role="tablist" aria-label={grupo || itens[0]?.grupo || 'Seções'}>
        {itens.map((it, i) => (
          <a
            key={it.id}
            ref={(el) => { refs.current[i] = el }}
            className="ms-subaba"
            role="tab"
            id={'tab-' + it.id}
            aria-selected={it.id === ativo ? 'true' : 'false'}
            href={it.href}
            tabIndex={it.id === ativo ? 0 : -1}
            onClick={(e) => { e.preventDefault(); if (it.href) navegar(it.href) }}
            onKeyDown={(e) => teclado(e, i)}
          >
            {it.nome}
          </a>
        ))}
      </div>
    </div>
  )
}

export function Contador3x3({ sucessos = 0, falhas = 0, rotuloExtra }) {
  const s = Math.min(3, sucessos || 0)
  const f = Math.min(3, falhas || 0)
  const rotulo = 'Testes de morte: ' + s + ' de 3 sucessos, ' + f + ' de 3 falhas' + (rotuloExtra ? ', ' + rotuloExtra : '')
  return (
    <span className="cb-morte" role="group" aria-label={rotulo}>
      <span className="cb-morte__linha" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className={'cb-morte__q cb-morte__q--ok' + (i < s ? ' is-on' : '')}>{i < s ? '✓' : '·'}</span>
        ))}
      </span>
      <span className="cb-morte__linha" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className={'cb-morte__q cb-morte__q--falha' + (i < f ? ' is-on' : '')}>{i < f ? '✗' : '·'}</span>
        ))}
      </span>
    </span>
  )
}

export function Campo({ rotulo, dica, erro, opc, children }) {
  return (
    <label className={'ms-campo' + (erro ? ' ms-campo--erro' : '')}>
      <span className="ms-campo__rotulo">
        {rotulo} {opc ? <span className="ms-campo__opc">{opc}</span> : null}
      </span>
      {children}
      {dica ? <span className="ms-campo__dica">{dica}</span> : null}
      {erro ? <span className="ms-campo__erro" role="alert"><Icon n="alerta" s={16} />{erro}</span> : null}
    </label>
  )
}

export function Caixa({ rotulo, sub, checked, onChange, name }) {
  return (
    <label className="ms-caixa">
      <input type="checkbox" className="ms-caixa__entrada" name={name} checked={!!checked} onChange={(e) => onChange && onChange(e.target.checked, e)} />
      <span className="ms-caixa__marca" aria-hidden="true"></span>
      <span className="ms-caixa__texto"><b>{rotulo}</b>{sub ? <small>{sub}</small> : null}</span>
    </label>
  )
}

export function ErrosResumo({ erros }) {
  if (!erros || !verificarErros(erros)) return null
  const lista = normalizarErros(erros)
  if (!lista.length) return null
  return (
    <div className="ms-alerta" role="alert" tabIndex={-1}>
      <Icon n="alerta" s={20} />
      <div className="ms-alerta__corpo">
        <p className="ms-alerta__titulo">Confira {lista.length === 1 ? 'o campo' : 'os campos'}</p>
        <ul className="form-erros__lista">
          {lista.map((e, i) => <li key={i}>{e.msg}</li>)}
        </ul>
      </div>
    </div>
  )
}
function verificarErros(e) { return e && (Array.isArray(e) ? e.length > 0 : typeof e === 'object' ? Object.keys(e).length > 0 : true) }
function normalizarErros(e) {
  if (Array.isArray(e)) return e
  if (typeof e === 'string') return [{ msg: e }]
  return Object.entries(e || {}).map(([campo, msg]) => ({ campo, msg: String(msg) }))
}

/* Diálogo modal nativo (<dialog>): Esc, backdrop e × fecham; foco volta ao gatilho (R2-09/F6). */
export function Dialogo({ aberto, titulo, onFechar, children, folha, largo }) {
  const ref = useRef(null)
  const gatilhoRef = useRef(null)
  useEffect(() => {
    const dlg = ref.current
    if (!dlg) return undefined
    if (aberto && !dlg.open) {
      gatilhoRef.current = typeof document !== 'undefined' ? document.activeElement : null
      try { dlg.showModal() } catch { dlg.setAttribute('open', '') }
    }
    return () => {
      if (dlg.open) { try { dlg.close() } catch { dlg.removeAttribute('open') } }
      const gatilho = gatilhoRef.current
      gatilhoRef.current = null
      if (gatilho && gatilho.isConnected && typeof gatilho.focus === 'function') {
        try { gatilho.focus({ preventScroll: true }) } catch { try { gatilho.focus() } catch { /* ignora */ } }
      }
    }
  }, [aberto])
  if (!aberto) return null
  const cls = 'ms-dialogo' + (folha ? ' ms-dialogo--folha' : '') + (largo ? ' ms-dialogo--largo' : '')
  return (
    <dialog
      ref={ref}
      className={cls}
      aria-labelledby="dlg-t"
      onCancel={(e) => { e.preventDefault(); onFechar && onFechar() }}
      onClose={() => { onFechar && onFechar() }}
      onClick={(e) => { if (e.target === e.currentTarget) onFechar && onFechar() }}
    >
      <div className="ms-dialogo__caixa">
        <div className="ms-dialogo__cabeca">
          <h2 className="ms-dialogo__titulo" id="dlg-t">{titulo}</h2>
          <button type="button" className="ms-btn ms-btn--terciario ms-btn--icone" onClick={() => onFechar && onFechar()} aria-label="Fechar">
            <Icon n="x" s={20} />
          </button>
        </div>
        <div className="ms-dialogo__corpo">{children}</div>
      </div>
    </dialog>
  )
}

/* ------------------------------------------------------------------ toasts */
const ToastCtx = createContext(null)
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const seq = useRef(0)
  const remover = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const toast = useCallback((msg, opt = {}) => {
    const id = ++seq.current
    setToasts((t) => [...t.slice(-3), { id, msg, tipo: opt.tipo || '', titulo: opt.titulo || '' }])
    setTimeout(() => remover(id), opt.tipo === 'erro' ? 9000 : 5200)
    return id
  }, [remover])
  const valor = useMemo(() => ({ toast }), [toast])
  return (
    <ToastCtx.Provider value={valor}>
      {children}
      <div id="toasts" className="ms-toasts" role="region" aria-label="Avisos" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={'ms-toast ' + (t.tipo ? 'ms-toast--' + t.tipo : '')} role={t.tipo === 'erro' ? 'alert' : 'status'}>
            <div className="ms-toast__corpo">
              {t.titulo ? <p className="ms-toast__titulo">{t.titulo}</p> : null}
              <p className="ms-toast__texto">{t.msg}</p>
            </div>
            <button type="button" className="ms-toast__fechar" aria-label="Fechar aviso" onClick={() => remover(t.id)}>
              <Icon n="x" s={18} />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
export function useToast() {
  const ctx = useContext(ToastCtx)
  return ctx ? ctx.toast : () => {}
}

/* ------------------------------------------------------------------ hook de recurso */
export function useRecurso(carregar, deps = []) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: null, cachedAt: null })
  const [tick, setTick] = useState(0)
  const montado = useRef(true)
  useEffect(() => { montado.current = true; return () => { montado.current = false } }, [])
  useEffect(() => {
    let vivo = true
    setEstado((s) => ({ ...s, carregando: true, erro: null }))
    Promise.resolve().then(carregar).then((r) => {
      if (!vivo) return
      if (r && typeof r === 'object' && 'cachedAt' in r && 'dados' in r) setEstado({ dados: r.dados, carregando: false, erro: null, cachedAt: r.cachedAt })
      else setEstado({ dados: r, carregando: false, erro: null, cachedAt: null })
    }).catch((err) => {
      if (!vivo) return
      setEstado((s) => ({ ...s, carregando: false, erro: err }))
    })
    return () => { vivo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  return { ...estado, recarregar: () => setTick((t) => t + 1), atualizar: setEstado }
}
