/* WebSocket /ws: cookie na handshake, subscribe por campanha, retomada por sequência,
   presença, reconexão com backoff; 4401 → sessão expirada (dispara evento global).
   Q1/BETA-J1-03: o servidor avisa `{type:'error', code:'too_many_connections', scope, limit,
   retryable:true}` antes do close 4408 — é LIMITE do canal ao vivo, não «sem conexão». */

export function urlWS() {
  if (import.meta && import.meta.env && import.meta.env.VITE_WS_URL) return import.meta.env.VITE_WS_URL
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return proto + '//' + window.location.host + '/ws'
}

export function conectarWS({
  campaignId,
  onEvent,
  onPresence,
  onStatus,
  onError,
  onSubscribed,
  onUnauthorized,
}) {
  let ws = null
  let fechado = false
  let tentativa = 0
  let emLimite = false
  let timer = null
  let pingTimer = null

  function limparTimer() {
    if (timer) { clearTimeout(timer); timer = null }
    if (pingTimer) { clearInterval(pingTimer); pingTimer = null }
  }

  function avisar(status, extra) { try { onStatus && onStatus(status, extra) } catch { /* ignora */ } }

  function abrir() {
    if (fechado) return
    avisar(tentativa === 0 ? 'conectando' : 'reconectando')
    try { ws = new WebSocket(urlWS()) } catch { agendar(); return }
    ws.onopen = () => {
      if (fechado) return
      tentativa = 0
      try { ws.send(JSON.stringify({ type: 'subscribe', campaignId })) } catch { /* ignora */ }
      pingTimer = setInterval(() => {
        try { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'ping' })) } catch { /* ignora */ }
      }, 25000)
    }
    ws.onmessage = (msg) => {
      let frame
      try { frame = JSON.parse(msg.data) } catch { return }
      if (!frame || typeof frame !== 'object') return
      if (frame.type === 'subscribed') { emLimite = false; avisar('online'); onSubscribed && onSubscribed(frame) }
      else if (frame.type === 'event' && frame.event) onEvent && onEvent(frame.event)
      else if (frame.type === 'presence') onPresence && onPresence(frame)
      else if (frame.type === 'error') {
        /* aviso estruturado do servidor (limite do canal ao vivo, etc.) */
        emLimite = true
        avisar('limite', frame)
        onError && onError(frame)
      }
    }
    ws.onclose = (ev) => {
      limparTimer()
      if (fechado) return
      if (ev.code === 4401) { avisar('expirado'); onUnauthorized && onUnauthorized(); return }
      if (ev.code === 4403) { avisar('proibido'); return }
      if (ev.code === 4408) { emLimite = true; avisar('limite') }
      agendar()
    }
    ws.onerror = () => { /* onclose cuida */ }
  }

  function agendar() {
    if (fechado) return
    const atraso = Math.min(15000, 800 * 2 ** Math.min(tentativa, 4))
    tentativa += 1
    /* durante um limite do servidor o status fica «limite» (o aviso não vira «reconectando») */
    if (!emLimite) avisar('reconectando')
    timer = setTimeout(abrir, atraso)
  }

  abrir()

  return {
    fechar() {
      fechado = true
      limparTimer()
      try { ws && ws.close() } catch { /* ignora */ }
    },
    /* «Tentar reconectar»: descarta o socket atual e abre já, zerando o backoff */
    reconectar() {
      if (fechado) return
      limparTimer()
      tentativa = 0
      emLimite = false
      const antigo = ws
      ws = null
      if (antigo) {
        try {
          antigo.onclose = null
          antigo.onerror = null
          antigo.onmessage = null
          antigo.close()
        } catch { /* ignora */ }
      }
      abrir()
    },
    enviar(frame) {
      try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(frame)) } catch { /* ignora */ }
    },
  }
}