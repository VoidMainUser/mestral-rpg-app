// AJ-2 · helpers da varredura de oclusão (elemento no centro × oclusão no fim do scroll)
// e do teclado virtual emulado via `visualViewport` (AC-010 / TO-30: sem aparelho,
// o critério manda emular o teclado pela `visualViewport` — nunca aprovar só por CSS).

/* Instala uma `window.visualViewport` controlável ANTES do app carregar.
   `altura` nula = segue window.innerHeight (teclado fechado); `window.__vvFake.definir(h)`
   simula o teclado subindo (a área visível encolhe, a viewport de LAYOUT e o
   `100dvh` NÃO mudam — é o comportamento de Chrome Android
   `interactive-widget=resizes-visual` e do Safari iOS). */
export function initVisualViewportFalso() {
  const alvo = new EventTarget()
  let altura = null
  const vv = {
    get height() { return altura == null ? window.innerHeight : altura },
    get width() { return window.innerWidth },
    offsetTop: 0, offsetLeft: 0, pageTop: 0, pageLeft: 0, scale: 1,
    addEventListener: (...a) => alvo.addEventListener(...a),
    removeEventListener: (...a) => alvo.removeEventListener(...a),
    dispatchEvent: (e) => alvo.dispatchEvent(e),
  }
  try { Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => vv }) } catch { /* ignora */ }
  function definir(h) {
    altura = h
    alvo.dispatchEvent(new Event('resize'))
    window.dispatchEvent(new Event('resize'))
  }
  window.__vvFake = { definir, fechar: () => definir(null), atual: () => vv.height }
}

/** Altura de "teclado aberto" para uma viewport: ~62% da altura (300 px em 360×800). */
export function alturaComTeclado(alturaViewport) {
  return Math.max(240, Math.round(alturaViewport * 0.62))
}
