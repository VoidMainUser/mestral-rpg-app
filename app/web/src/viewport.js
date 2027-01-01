/* AJ-2 · altura visível de verdade (teclado virtual / barra do navegador).

   Contrato do layout (`app.css:15`): `body{ height: var(--vvh, 100dvh) }` — o
   app ocupa a altura da viewport e cada shell tem UM scroller (`<main>`).
   O `100dvh` segue a viewport de LAYOUT. Quando o teclado virtual abre, o
   Chrome Android (padrão `interactive-widget=resizes-visual`) e o Safari iOS
   NÃO encolhem a viewport de layout: `100dvh` continua 800 px enquanto a área
   visível cai para ~500 px. Com `body{overflow:hidden}` e o scroller já no
   fim, o último trecho do conteúdo (ex.: os botões [Cancelar] / [Excluir
   minha conta] de `/conta/excluir`) fica atrás do teclado e nenhum scroll o
   alcança — a última linha visível é a «Falta: …» (relato do dono, 01/01/2027).

   O protótipo aprovado já fazia isto (`ux\\07-prototipo\\index.html`, comentário
   «teclado virtual (visualViewport): o app encolhe, o compositor sobe»): lê
   `visualViewport.height` e grava em `--vvh`. A Fase B trouxe o `var(--vvh)`
   no CSS e nunca definiu a variável (R16/IB5 registrou: «`--vvh` não é
   definido em lugar nenhum»). Este módulo é o elo que faltava. */

let ultimaAltura = 0

/** Grava `--vvh` (px) a partir de `visualViewport.height`; devolve a altura usada. */
export function aplicarAlturaVisivel() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return 0
  const raiz = document.documentElement
  if (!raiz) return 0
  const vv = window.visualViewport
  /* zoom por pinça (scale > 1) encolhe a viewport visual, mas não é «tela
     menor»: manter a altura com scale 1 evita o app encolher ao dar zoom no
     texto. FIX-AJ2/REV27-05: a PRIMEIRA chamada pode já chegar com zoom
     (página recarregada com zoom, rotação durante a pinça) — sem `ultimaAltura`
     a altura não zoomada é a viewport de LAYOUT (`window.innerHeight`), que o
     zoom de pinça não altera (antes a guarda não atuava e `--vvh` recebia a
     altura zoomada, ex.: 400 em vez de 800). */
  if (vv && typeof vv.scale === 'number' && vv.scale > 1.01) {
    const base = ultimaAltura || Math.floor(window.innerHeight || 0)
    if (base > 0) {
      if (base !== ultimaAltura) raiz.style.setProperty('--vvh', base + 'px')
      ultimaAltura = base
      return base
    }
  }
  const bruta = vv && vv.height > 0 ? vv.height : window.innerHeight
  const h = Math.floor(bruta || 0)
  if (!(h > 0)) return ultimaAltura
  if (h !== ultimaAltura) raiz.style.setProperty('--vvh', h + 'px')
  ultimaAltura = h
  return h
}

/** Liga os ouvintes (`visualViewport` resize/scroll, janela resize/orientationchange).
 *  Devolve a função que desliga (útil em teste/HMR). */
export function sincronizarAlturaVisivel() {
  if (typeof window === 'undefined') return () => {}
  const rodar = () => { try { aplicarAlturaVisivel() } catch { /* nunca derruba o app */ } }
  const vv = window.visualViewport
  const temVv = vv && typeof vv.addEventListener === 'function'
  if (temVv) {
    vv.addEventListener('resize', rodar)
    vv.addEventListener('scroll', rodar)
  }
  window.addEventListener('resize', rodar)
  window.addEventListener('orientationchange', rodar)
  rodar()
  return () => {
    if (temVv) {
      vv.removeEventListener('resize', rodar)
      vv.removeEventListener('scroll', rodar)
    }
    window.removeEventListener('resize', rodar)
    window.removeEventListener('orientationchange', rodar)
  }
}

/* só para teste: esquece a última altura medida */
export function _esquecerAlturaVisivel() { ultimaAltura = 0 }
