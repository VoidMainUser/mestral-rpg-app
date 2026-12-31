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

export function definirTema(t) {
  const valor = t === 'claro' ? 'claro' : 'escuro'
  try { localStorage.setItem(TEMA_KEY, valor) } catch { /* ignora */ }
  document.documentElement.classList.add('tema-trocando')
  aplicarTema(valor)
  setTimeout(() => document.documentElement.classList.remove('tema-trocando'), 320)
  return valor
}

export function temaAtual() {
  return document.documentElement.getAttribute('data-tema') === 'claro' ? 'claro' : 'escuro'
}
