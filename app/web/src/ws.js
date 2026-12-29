/* WebSocket /ws: cookie na handshake, subscribe por campanha, retomada por sequência,
   presença, reconexão com backoff; 4401 → sessão expirada (dispara evento global). */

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
  onSubscribed,
  onUnauthorized,
}) {
  let ws = null
  let fechado = false
  let tentativa = 0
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
      if (frame.type === 'subscribed') { avisar('online'); onSubscribed && onSubscribed(frame) }
      else if (frame.type === 'event' && frame.event) onEvent && onEvent(frame.event)
      else if (frame.type === 'presence') onPresence && onPresence(frame)
    }
    ws.onclose = (ev) => {
      limparTimer()
      if (fechado) return
      if (ev.code === 4401) { avisar('expirado'); onUnauthorized && onUnauthorized(); return }
      if (ev.code === 4403) { avisar('proibido'); return }
      agendar()
    }
    ws.onerror = () => { /* onclose cuida */ }
  }

  function agendar() {
    if (fechado) return
    const atraso = Math.min(15000, 800 * 2 ** Math.min(tentativa, 4))
    tentativa += 1
    avisar('reconectando')
    timer = setTimeout(abrir, atraso)
  }

  abrir()

  return {
    fechar() {
      fechado = true
      limparTimer()
      try { ws && ws.close() } catch { /* ignora */ }
    },
    enviar(frame) {
      try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(frame)) } catch { /* ignora */ }
    },
  }
}
