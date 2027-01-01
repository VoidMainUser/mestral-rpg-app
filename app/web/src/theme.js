/* Tema (ADR-0009): escuro é padrão; claro só por escolha neste dispositivo.
   Aplicado antes do paint por /tema.js no <head> (script externo — CSP sem inline). */

export const TEMA_KEY = 'mestral.tema'

export function lerTemaSalvo() {
  try { return localStorage.getItem(TEMA_KEY) === 'claro' ? 'claro' : 'escuro' } catch { return 'escuro' }
}

export const THEME_COLOR = { escuro: '#12100d', claro: '#ece3d0' }

export function aplicarTema(t) {
  const raiz = document.documentElement
  if (t === 'claro') raiz.setAttribute('data-tema', 'claro')
  else raiz.removeAttribute('data-tema')
  /* LA-16: o meta theme-color acompanha o tema (escuro #12100d ↔ claro #ece3d0). */
  try {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', t === 'claro' ? THEME_COLOR.claro : THEME_COLOR.escuro)
  } catch { /* ignora */ }
}

/* IB4/TO-14: uma só fonte de verdade para os dois controles do tema (botão do
   topo em todos os shells + segmented «Aparência» da Ajuda). Quem quer ler o
   tema se inscreve aqui; quem troca chama definirTema — todos atualizam juntos. */
const assinantes = new Set()

export function assinarTema(fn) {
  assinantes.add(fn)
  try { fn(temaAtual()) } catch { /* assinante com falha não derruba os demais */ }
  return () => { assinantes.delete(fn) }
}

function notificar(valor) {
  for (const fn of assinantes) {
    try { fn(valor) } catch { /* ignora */ }
  }
}

export function definirTema(t) {
  const valor = t === 'claro' ? 'claro' : 'escuro'
  try { localStorage.setItem(TEMA_KEY, valor) } catch { /* ignora */ }
  document.documentElement.classList.add('tema-trocando')
  aplicarTema(valor)
  notificar(valor)
  setTimeout(() => document.documentElement.classList.remove('tema-trocando'), 320)
  return valor
}

export function temaAtual() {
  return document.documentElement.getAttribute('data-tema') === 'claro' ? 'claro' : 'escuro'
}
