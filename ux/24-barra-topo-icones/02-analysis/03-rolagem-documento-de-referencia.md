# 03 · Rolagem em telas longas — documento de referência (para IB4/IB5) e critério de aceite

> **Pergunta desta dimensão:** qual é o comportamento esperado de rolagem no app e por que «Sua conta» não rola?
> **Status da causa:** **confirmada na sonda** `[M]` com o CSS real + a estrutura do `AuthShell` (360×800 e 1280×720, 2 temas não alteram layout). **Não** confirmada dentro do app rodando com backend/cadastro — isso é do **IB5**, que também varre todas as rotas (escopo ampliado pela orquestração no card `t_572cd91c`).
> **Evidência bruta:** `03-dossiers\02-sonda-rolagem-medicoes.md` e `03-dossiers\sonda-scroll.html`.

## 1 · O modelo esperado: «um shell, um viewport, um container de rolagem»

O app é um **app de painel** (`body` do tamanho da viewport, `overflow:hidden`), não um documento que rola. Isso é intencional: cabeçalho fixo, barra de abas/dock e compositor fixos (Mesa). A regra que sustenta isso:

```
body (100dvh, overflow:hidden)            ← nunca rola
└─ #app (flex:1; min-height:0)
   └─ shell (flex:1; min-height:0; height:100%; display:flex; flex-direction:column)
      ├─ cabeçalho           flex:none     ← não rola, não sai da tela
      ├─ banner (se houver)  flex:none
      ├─ ──────────────── CONTEÚDO/MAIN: flex:1 1 0; min-height:0; overflow-y:auto ──
      │   └─ coluna (max-width) — conteúdo longo rola AQUI
      └─ rodapé/dock/compositor  flex:none  ← não rola
```

- **Um** container de rolagem vertical por tela (o `<main>` do shell). Listas internas (feed, dropdowns) e diálogos podem ter o próprio scroller, mas o **conteúdo da tela** não pode depender de `window`/`body`.
- `overflow:hidden` no `body` só é válido se **cada shell** tiver um filho com `overflow-y:auto` e a cadeia de flex tiver `min-height:0` em todos os ancestrais até ele. Quando falta um elo, o conteúdo é recortado sem erro visível — foi o que aconteceu no `AuthShell`.
- `100vh` nunca; `100dvh`/`var(--vvh, 100dvh)` sempre (barra do navegador móvel) — `app.css:15` já usa.
- `position:fixed` só para cromo flutuante (toast/aviso), nunca para o conteúdo de uma tela que precisa rolar.

## 2 · Regras numeradas (R-01…R-08)

| # | Regra | Por quê / onde |
|---|---|---|
| **R-01** | Raiz: `html,body{height:100%}` + `body{height:var(--vvh,100dvh);overflow:hidden}` pode ficar; é o `body` que **não** rola. | `app.css:6–15` já é assim. |
| **R-02** | Cadeia flex: `#app`, `.app`, `.ms-auth`, `.pub-corpo`/`.app-corpo` herdam `flex:1 1 0; min-height:0`; o shell ocupa a altura do `#app` (`height:100%` ou `flex:1 1 0`), **nunca** só `min-height:100dvh`. | `#app` (`app.css:14`) já tem `min-height:0`; `.app` (`app.css:33`) tem `flex:1 1 0;min-height:0;height:100%`; **`.ms-auth` (`auth.css:34`) não tem nenhum dos três** — só `min-height:100dvh`. |
| **R-03** | A região de conteúdo do shell é o **scroller**: `flex:1 1 0; min-height:0; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; overscroll-behavior-y:contain;` + padding inferior com `env(safe-area-inset-bottom)`; `scroll-padding-bottom` quando há compositor/dock fixos por cima. | `.pub-corpo` (`app.css:42`) e `.app-corpo` (`app.css:64–67`) já seguem; **`.ms-auth__principal` (`auth.css:44`) não tem `min-height:0` nem `overflow-y`**. |
| **R-04** | Cabeçalho e rodapé do shell são `flex:none` (não encolhem nem somem quando o conteúdo rola). | `.pub-cab`/`.app-cab` já têm `flex:none` (`app.css:35,48`); `.ms-auth-topo` **não** tem. |
| **R-05** | Mesa é a exceção deliberada: `.app-corpo.mesa-corpo{overflow:hidden}` com `.mesa-feed` como scroller (`app.css:91,102`). Não «consertar» a Mesa trocando-a para rolagem de página. | Compositor/dock fixos; o feed ancora embaixo (`App.jsx:163–165`). |
| **R-06** | **Reset de rolagem por rota:** ao mudar de rota/aba, o scroller do novo conteúdo começa no topo (`scrollTop=0`). Hoje `App.jsx:162–165` zera só `window` e reancora `#feed-mesa`; `.app-corpo`, `.pub-corpo` e o scroller do AuthShell não são zerados `[V]` (hipótese de resíduo entre abas no mesmo `CampaignShell` — testar no IB5). | Sem isso, sair de Membros rolada no fim para Mesa abre a Mesa «no meio». |
| **R-07** | Teclado/foco: Tab até um alvo fora da dobra rola o container para mostrá-lo (nativo do scroller) — sem `outline` cortado. Com sub-abas sticky: o «< Mesa» **não** é sticky (rola para fora de vista); as sub-abas fixam no topo do scroller (celular `top:0`, `app.css:72`; desktop `top:-20px`, `app.css:86`); `scroll-margin-top` no `h1`/alvos ≥ altura **visível** da faixa sticky em cada viewport (medir; não presumir 0). | AC-012/AC-016 exigem foco visível e foco no `h1`; o «< Mesa» é o 1º elemento do `<main>`, acima das sub-abas, e some ao rolar; tabular até o `h1` após trocar de sub-aba rolada tem de mostrar o foco abaixo da faixa (TO-18/TO-27). Em `/conta` (AuthShell) o mesmo critério vale dentro de `.ms-auth__principal` (TO-27). |
| **R-08** | Diálogos/folhas: `max-height:calc(100dvh - 16px)` e corpo com `overflow-y:auto` (já em `app.css:123–125`); com overlay aberto o conteúdo atrás não rola. | Mantido; não regride. |

## 3 · O defeito de `/conta`: causa raiz (hipótese confirmada `[M]`)

**Onde:** `/conta` e todas as telas do `AuthShell` (auth + conta) usam `<div className="ms-auth">` → `<header className="ms-auth-topo">` + `<main className="ms-auth__principal">` (`auth.jsx:17–26`).

**Causa:** `.ms-auth{display:flex;flex-direction:column;min-height:100dvh}` (`auth.css:34`) dentro de `#app` (altura fixa = viewport pelo `body{height:…;overflow:hidden}`). Como `min-height` não limita e não há `flex:1 1 0;min-height:0`, o `.ms-auth` cresce até a altura do conteúdo (1577 px em 360). O `body` recorta em 800 px e **nenhum ancestral tem `overflow-y:auto`**: `window.scrollTo` → `scrollY = 0`; `body.scrollTop` → 0; `.ms-auth.scrollTop` → 0. O `documentElement.scrollHeight` até reporta 1577 (parece rolável), mas o `body` com `overflow:hidden` corta o gesto — «parece que dá para rolar e não dá».

**Medição (sonda, 12 blocos de conteúdo; `[M]`):**

| Viewport | Estado | `.ms-auth` client/scroll | `__principal` client/scroll | `window.scrollY` | `body.scrollTop` | `.ms-auth.scrollTop` | rola `__principal`? | último bloco visível |
|---|---|---|---|---|---|---|---|---|
| 360×800 | hoje | 800 / 1577 | 744 / 1521 | 0 | 0 | 0 | **não** (0) | não (bottom 1561) |
| 360×800 | corrigido (variante C) | 800 / 800 | 744 / 1521 | 0 | 0 | 0 | **sim — 777 px** | **sim** |
| 360×800 | variante B (`.ms-auth` rola) | 800 / 1577 | 744 / 1521 | 0 | 0 | 777 | — | sim (mas o cabeçalho rola junto) |
| 1280×720 | hoje | 720 / 1386 | 664 / 1330 | 0 | 0 | 0 | **não** (0) | não (bottom 1353) |
| 1280×720 | corrigido (variante C) | 720 / 720 | 664 / 1330 | 0 | 0 | 0 | **sim — 666 px** | **sim** |

- `html`/`body` têm `overflow:hidden`; `documentElement.scrollWidth` = 360 (sem overflow horizontal).
- A variante B (`.ms-auth{flex:1 1 0;min-height:0;height:100%;overflow-y:auto}`) também rola, mas leva o cabeçalho junto (ele sai da tela). **Rejeitada** como padrão; aceitável só se o IB5 não puder mexer em `auth.css` (não é o caso).

## 4 · Correção esperada por shell

### 4.1 · AuthShell — a correção (medida na variante C)
Em `app\web\src\styles\auth.css`:

| Seletor | Hoje (linha) | Esperado |
|---|---|---|
| `.ms-auth` | `display:flex; flex-direction:column; min-height:100dvh; …` (`:34`) | `flex:1 1 0; min-height:0; height:100%;` + `display:flex; flex-direction:column;` (mantém `container-type:inline-size`); **sem** `min-height:100dvh` |
| `.ms-auth-topo` | `min-height:56px; …` (`:35–39`) | `flex:none;` (além do que já há) |
| `.ms-auth__principal` | `flex:1 1 auto; width:100%; padding:var(--esp-4)` (`:44`) | `flex:1 1 0; min-height:0; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; overscroll-behavior-y:contain;` + manter `width:100%`, padding e o `@container` de `:69–77` (que já centraliza o cartão) |
| `.ms-auth__rodape` | dentro do `__principal` (`auth.jsx:41–45`) | rola junto com o conteúdo (é o último elemento em telas de auth) — ok |
| `@media (prefers-reduced-motion)` e `@container` | `:69–77`, `:193–196` | inalterados |

O DOM do `AuthShell` (`auth.jsx:8–49`) **não precisa mudar** (nem `Conta.jsx`): o cabeçalho e o `<main>` já são irmãos. Evitar `overflow:hidden` no `.ms-auth` (cortaria conteúdo com zoom).

**Por que não é «gambiarra»:** devolve o `AuthShell` ao mesmo contrato dos outros dois shells (`.pub-corpo`, `.app-corpo`) — um shell que ocupa a altura do viewport e tem o `<main>` como único scroller. O `ms-auth` deixa de ter altura de documento.

### 4.2 · PublicShell — já está correto
`.app.app--publica` (`app.css:33`) + `.pub-cab{flex:none}` (`:35`) + `.pub-corpo{flex:1 1 0;min-height:0;overflow-y:auto}` (`:42`) + `.pub-col` (`:43`). Regressão proibida: **não** trocar por `overflow:hidden` nem remover `min-height:0`. Cobre landing, `/campanhas`, legais, convites, importar, 404.

### 4.3 · CampaignShell — já está correto; cuidado com a Mesa e o novo «< Mesa»
`.app-corpo{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden}` (`app.css:64–67`); `banners` `flex:none` (`:60`); dock `flex:none` (`:69`); Mesa troca para `overflow:hidden` + `.mesa-feed` scroller (`:91,102`) — **não** tocar. Nas configurações, o `<main>` ganha o «< Mesa» no topo do conteúdo (antes das sub-abas sticky) — o scroller continua `.app-corpo`; o sticky das sub-abas (`app.css:72`, desktop `top:-20px` em `:86`) permanece; o «< Mesa» **não** é sticky (rola para fora de vista). Garantir `scroll-padding-top`/`scroll-margin-top` ≥ altura visível da faixa sticky (medir em 360 e 1280; não presumir 0) para o `h1` não ficar sob as sub-abas quando o foco vier por Tab (REV16-03).

### 4.4 · Rotas que precisam de conferência do IB5 (mesmo que a causa seja a mesma)
`/conta` (AuthShell — a que o dono viu), `/conta/definir-senha`, `/conta/excluir`, `/conta/excluida`, `/trocar-senha`, `/entrar` (com teclado/zoom), `/criar-conta`, `/esqueci-senha`, `/confirmar-email`, `/redefinir-senha` (todas AuthShell); `/privacidade`, `/termos`, `/documentos`, `/campanhas`, `/convite/:token`, `/convite/:token/aceitar`, `/licenca`, `/campanhas/importar`, `/` (PublicShell); `/c/:id/mesa` (feed próprio), `/c/:id/ficha`, `/c/:id/combate`, `/c/:id/caderno`, `/c/:id/biblioteca`, `/c/:id/ajuda`, `/c/:id/campanha` (+ `/convites`, `/ajustes`) (CampaignShell). **O IB5 deve varrer todas** (tabela `rota × viewport × tema → OK/FALHA` + `scrollHeight × clientHeight` + prints das falhas), incluindo listas/overlays internos (diálogos, painéis de membros/convites, folhas do combate). O escopo completo está no comentário de orquestração do card `t_572cd91c`.

## 5 · Método de medição — `MED-SCROLL` (para o IB5/IB6)

1. Abrir a rota com conteúdo que **estoure** a altura (12+ blocos em `/conta`; várias campanhas; membros/convites longos; zoom 200% ou fonte maior; texto longo sem espaços).
2. Achar o scroller: o ancestral do conteúdo com `overflow-y` computado `auto|scroll` e `scrollHeight > clientHeight`.
3. Medir `scroller.scrollHeight`, `scroller.clientHeight`, `document.documentElement.scrollHeight`, `window.scrollY`, `body.scrollTop`, `scroller.scrollTop`.
4. `scroller.scrollTop = scroller.scrollHeight` (e repetir por `PageDown`/`End`/toque/roda) → o **último** elemento focável/visível da tela tem `getBoundingClientRect().bottom <= innerHeight` (e `>= 0`), sem cortar.
5. `window.scrollY === 0` e `document.documentElement.scrollWidth <= innerWidth` (sem rolagem horizontal — AC-001).
6. Teclado: Tab até o último controle (ex.: [Excluir minha conta], [Privacidade], [Termos]); o elemento fica visível ao receber foco; nenhum trap; Shift+Tab volta.
7. Conteúdo curto: `scrollHeight <= clientHeight` → `scrollTop` permanece 0, sem rolagem fantasma, sem barra, sem área vazia que rola.
8. Troca de rota: rolar uma tela longa, trocar de aba/rota, verificar que o novo scroller está em `scrollTop = 0` (R-06).
9. Repetir nos 2 temas (layout igual; contar) e nos 2 viewports (360×800 e 1280×720). Registrar no relatório do IB5; **iOS/Android e leitor de tela reais: `[NV]`** se não houver aparelho.

## 6 · Critério de aceite (resumo; detalhe em `06-criterios-aceite-to.md`)

- **TO-25 (P0):** `/conta` rola até o último bloco (bloco de perigo, rodapé, «Minhas campanhas») em 360×800 e 1280×720, 2 temas; `scroller` satisfaz `scrollHeight > clientHeight`; `window.scrollY === 0`; cabeçalho permanece visível (fixo no topo do shell).
- **TO-26 (P0):** padrão: toda tela com conteúdo maior que a viewport tem **um** scroller vertical acessível; nenhuma tela usa `overflow:hidden` no shell sem filho rolável; `min-height:0` na cadeia; zero rolagem horizontal; sem rolagem fantasma quando o conteúdo cabe.
- **TO-27 (P0):** teclado: do topo ao último controle, o foco rola o container e o elemento fica visível; `End`/`PageDown` funcionam com foco fora de campo de texto; skip-link funciona; sem trap. **Inclui `/conta` explicitamente (REV16-06):** skip-link → `#conteudo` dentro do novo scroller `.ms-auth__principal`, sem corte por `overflow:hidden` de ancestral; `h1` com foco visível (no baseline `6181950`: `auth.jsx:26` sem `tabindex`, `auth.css:53–54` com `outline:none`); 360×800 e 1280×720.
- **TO-28 (P1):** reset de rolagem ao trocar de rota/aba (R-06); Mesa mantém o comportamento do feed (âncora embaixo) e não rola a página.
- **TO-29 (P1):** scrollers internos (diálogos/folhas `max-height` + corpo rolável; listas; feed) não vazam rolagem para o fundo; conteúdo atrás de overlay não rola; padding/scroll-padding inferiores respeitam `safe-area-inset-bottom` e o dock/compositor.
- **TO-30 (P1, `[NV]` se sem aparelho):** iOS/Safari real: `100dvh`, `-webkit-overflow-scrolling:touch`, `overscroll-behavior`, teclado virtual — registrar o que não foi possível verificar.

## SOURCES (NAVEGAÇÃO)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\02-sonda-rolagem-medicoes.md
 -> Saída bruta da sonda (antes/depois, 360 e 1280) e limites

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\sonda-scroll.html
 -> Sonda reproduzível (HTML + CSS real via file://)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\03-dossiers\03-sprite-e-codigo-bruto.md
 -> Trechos literais do AuthShell e das regras CSS de altura/overflow

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\01-inventario-topo-por-tela.md
 -> Seção 6: tabela de rolagem por shell e a nota sobre reset de rota

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> TO-25…TO-30 (critério completo com método e prioridade)

C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\07-deltas-ux03-04-08-app-web.md
 -> Deltas para app\web (auth.css/auth.jsx/App.jsx) e para o IB5
```
