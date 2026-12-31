# 02 · Sonda de rolagem — método, medições brutas (antes/depois, 360 e 1280) e limites

> **O que é:** reprodução mínima do `/conta` (DOM do `AuthShell` + CSS real do app) rodada em navegador Chromium via `browser_exec`/CDP em 2026-12-31, para testar a hipótese do IB1 sobre a rolagem quebrada. **Não é** o app rodando com backend; é a confirmação da causa em CSS/layout. A confirmação em `/conta` de verdade e a varredura de todas as rotas são do **IB5**.
> **Arquivo reproduzível:** `03-dossiers\sonda-scroll.html` (cópia literal; CSS carregado por `file://` de `app\web\src\styles\`).
> **Evidência:** `[M]`.

## 1 · Montagem

- **Página:** `sonda-scroll.html` — `<!doctype html>` com `<link>` para `ds.css`, `app.css`, `auth.css` reais de `app\web\src\styles\`; corpo exatamente como o `AuthShell` (`body > #app > .ms-auth > a.skip + header.ms-auth-topo + main.ms-auth__principal > .ms-auth__cartao`, ver `auth.jsx:17–27`); 12 seções `.conta-sec` acrescentadas por script (≈ 1521 px de principal em 360, ≈ 1330 px em 1280) para estourar a altura.
- **Navegador:** Chromium do harness (headless), `Emulation.setDeviceMetricsOverride` com `deviceScaleFactor=1`, `mobile=true` em 360×800 e `mobile=false` em 1280×720. **Não** é aparelho real; sem teclado virtual/touch physics reais.
- **Variantes testadas** (CSS injetado só na sonda):
  - **hoje:** nenhum CSS extra (o app como está).
  - **A (hoje):** idem.
  - **B:** `.ms-auth{flex:1 1 0; min-height:0; height:100%; overflow-y:auto; -webkit-overflow-scrolling:touch}` — o shell inteiro rola.
  - **C (recomendada):** `.ms-auth{flex:1 1 0; min-height:0; height:100%}` + `.ms-auth-topo{flex:none}` + `.ms-auth__principal{flex:1 1 0; min-height:0; overflow-y:auto; -webkit-overflow-scrolling:touch; overscroll-behavior:contain}` — só o `<main>` rola; o cabeçalho fica fixo.
- **Medição:** `clientHeight`/`scrollHeight` de `documentElement`, `body`, `#app`, `.ms-auth`, `.ms-auth__principal`; `window.scrollY` após `scrollTo(0, 99999)`; `body.scrollTop` e `.ms-auth.scrollTop` após atribuir `99999`; `main.scrollTop` após atribuir `99999`; `getBoundingClientRect()` do último bloco (`.conta-sec` nº 12) antes/depois.

## 2 · Saída bruta — 360×800

### 2.1 · Hoje (como está no app)
```
html:   clientHeight 800   scrollHeight 1577
body:   clientHeight 800   scrollHeight 1577   overflow hidden   display flex   height 800px
#app:   clientHeight 800   scrollHeight 1577
.ms-auth: clientHeight 800  scrollHeight 1577  overflowY visible  minHeight 800px  height 800px  flex "0 1 auto"  display flex
.ms-auth__principal: altura 1521 px
último bloco: bottom 1561 (fora da viewport de 800)
tentativas: window.scrollY = 0 · body.scrollTop = 0 · .ms-auth.scrollTop = 0
último bloco depois: bottom 1561 (não se moveu)
main.scrollTop após atribuir 400: 0
```

### 2.2 · Variante B (`.ms-auth` rola)
```
html: 800 / 800 · #app: 800 / 800
.ms-auth: clientHeight 800  scrollHeight 1577  overflowY auto  minHeight 0px  height 800px  flex "1 1 0px"
.ms-auth.scrollTop = 777  (1577 − 800) → rola
(cabeçalho .ms-auth-topo sai da tela junto — não medido à parte na variante B)
```

### 2.3 · Variante C (recomendada — `<main>` rola, cabeçalho fixo)
```
yJanela (window.scrollY) = 0
yAuth (.ms-auth.scrollTop) = 0       ← shell não rola
yMain (.ms-auth__principal.scrollTop) = 777
main: scrollHeight 1521 / clientHeight 744   → rola 777 px
cabeçalho .ms-auth-topo: altura 56 px (permanece)
último bloco visível após rolar: True
```

## 3 · Saída bruta — 1280×720

### 3.1 · Hoje
```
html: 720 / 1386 · body: 720 / 1386  overflow hidden  display flex  height 720px
#app: 720 / 1386
.ms-auth: clientHeight 720  scrollHeight 1386  overflowY visible  minHeight 720px  height 720px  flex "0 1 auto"
.ms-auth__principal: altura 1330 px
último bloco: bottom 1353 (fora da viewport de 720)
tentativas: window.scrollY = 0 · body.scrollTop = 0 · .ms-auth.scrollTop = 0
```

### 3.2 · Variante C
```
yJanela = 0 · yAuth = 0 · yMain = 666
main: scrollHeight 1330 / clientHeight 664  → rola 666 px
cabeçalho: 56 px · último bloco visível após rolar: True
```

## 4 · Leitura dos números

| Grandeza | 360×800 | 1280×720 | Leitura |
|---|---|---|---|
| Conteúdo total (`.ms-auth` scroll) | 1577 px | 1386 px | estoura a viewport nos dois |
| `documentElement.scrollHeight` (hoje) | 1577 | 1386 | **sugere** que há 777/666 px para rolar — mas… |
| `window.scrollY` máximo atingido (hoje) | **0** | **0** | …a janela não rola: `body{overflow:hidden}` corta |
| `body.scrollTop` máximo (hoje) | **0** | **0** | idem |
| `.ms-auth.scrollTop` máximo (hoje) | **0** | **0** | `overflow-y: visible` + `min-height:100dvh` → cresce em vez de rolar |
| `main.scrollTop` após forçar 400 (hoje) | **0** | — | o `<main>` não é scroller |
| Variante C: `main.scrollTop` máximo | **777** | **666** | rola exatamente o excedente |
| Variante C: cabeçalho | 56 px visível | 56 px visível | permanece fixo; só o conteúdo rola |
| Variante C: último bloco | visível | visível | todo o conteúdo alcançável |

**Conclusão `[M]`:** o sintoma «parece que dá para rolar e não dá» é exatamente isto: `documentElement.scrollHeight > clientHeight` (o navegador calcula o transbordo), mas o `body` com `overflow:hidden` recorta e o único elemento que poderia rolar (`.ms-auth`) não tem `overflow-y`. Aplicar as regras de `02-analysis\03-rolagem-documento-de-referencia.md` R-02/R-03 (variante C) resolve nos dois viewports.

## 5 · Limites da sonda (o que ela **não** prova)

- **Não** é o app de verdade: sem backend/sessão/cadastro real, sem `/api/auth/me`, sem os dados reais de `/conta` (as 12 seções são sintéticas, altura ~1521 px em 360). A confirmação em `/conta` com dados reais é do IB5.
- **Não** mediu outras rotas (`/entrar`, `/criar-conta`, `/conta/excluir`, etc.) nem componentes internos (diálogos, listas, feed). O IB5 faz a varredura.
- **Não** mediu aparelho real (iOS/Safari/Android/Chrome), teclado virtual, momentum, `overscroll-behavior` real, nem leitor de tela — `[NV]` (TO-30/TO-24).
- **Não** mediu o reset de rolagem entre rotas (R-06) nem o foco/teclado dentro de `/conta` — `[NV]` (hipótese de código em `App.jsx:162–165`; critério TO-27/TO-28).
- A variante C foi aplicada como `<style>` injetado; o IB5 deve aplicá-la nos seletores reais de `auth.css` (ver `07-deltas…` §7.6) e rodar `npm test`/e2e.
- `mobile=true` no CDP apenas emula viewport/UA/meta viewport; não é um iPhone. O `deviceScaleFactor=1` não afeta layout.

## 6 · Como reproduzir

1. Abrir `03-dossiers\sonda-scroll.html` (os links `file:///C:/Users/jonna/Documents/mestral-rpg-ui-driven/app/web/src/styles/…` precisam existir na máquina) em 360×800.
2. No console: rodar o bloco de medida da seção 1 (ou o mesmo usado no harness) e repetir com `document.documentElement.setAttribute('data-probe','fixc')` após injetar o CSS da variante C.
3. Alternativamente, no app: IB5 usa o mesmo script em `/conta` real (com `rota × viewport × tema`), como descrito em `03-rolagem…` §5.

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\sonda-scroll.html
 -> Sonda HTML usada (CSS real por file://)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md
 -> Interpretação, regras R-01…R-08 e correção esperada por shell

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\01-inventario-topo-por-tela.md
 -> Seção 6: tabela de rolagem por shell

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> TO-25…TO-30 (critérios de rolagem)
```
