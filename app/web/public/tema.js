/* Tema (ADR-0009) e splash de abertura (ux/12) — script EXTERNO no <head> (CSP: script-src 'self', sem inline).
   Roda antes do primeiro paint: tema e sessão do splash são decididos aqui. */
(function () {
  'use strict';
  try {
    if (localStorage.getItem('mestral.tema') === 'claro') {
      document.documentElement.setAttribute('data-tema', 'claro');
      /* LA-16: o meta theme-color também acompanha o tema ANTES do paint (#12100d ↔ #ece3d0). */
      try {
        var metaTema = document.querySelector('meta[name="theme-color"]');
        if (metaTema) metaTema.setAttribute('content', '#ece3d0');
      } catch (e2) { /* ignora */ }
    }
  } catch (e) { /* ignora */ }
  var jaVisto = false;
  try {
    if (sessionStorage.getItem('mestral.splash.visto') === '1') {
      document.documentElement.classList.add('sem-splash');
      jaVisto = true;
    } else {
      sessionStorage.setItem('mestral.splash.visto', '1');
    }
  } catch (e) { jaVisto = true; }

  function iniciarSplash() {
    var el = document.getElementById('splash');
    if (!el || jaVisto) { if (el) el.hidden = true; return; }
    var saindo = false;
    var reduzir = false;
    try { reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* ignora */ }

    function limpar() {
      try {
        document.removeEventListener('pointerdown', fecharManual);
        document.removeEventListener('click', fecharManual);
        document.removeEventListener('keydown', fecharTecla);
      } catch (e) { /* ignora */ }
    }
    function sair() {
      if (saindo) return;
      saindo = true;
      clearTimeout(tAuto);
      clearTimeout(tFim);
      limpar();
      if (reduzir) { el.hidden = true; return; }
      el.classList.add('is-saindo');
      setTimeout(function () { el.hidden = true; }, 180);
    }
    function fecharManual() { sair(); }
    function fecharTecla(ev) {
      if (ev.key === 'Enter' || ev.key === 'Escape' || ev.key === ' ') { ev.preventDefault(); sair(); }
    }
    /* --splash-duracao: 1000ms (fade de 180ms começa em 820ms) — teto de 1,2 s do AC-106 */
    var tAuto = setTimeout(function () { if (!saindo) el.classList.add('is-saindo'); }, 820);
    var tFim = setTimeout(function () { el.hidden = true; limpar(); }, 1000);
    document.addEventListener('pointerdown', fecharManual);
    document.addEventListener('click', fecharManual);
    document.addEventListener('keydown', fecharTecla);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciarSplash);
  else iniciarSplash();
})();
