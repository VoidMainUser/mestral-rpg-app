# FIX-IB5 · Ajustes do R16 (REV18-01…05) — cobertura da varredura, a11y estrito, safe-area, jsonl e polimentos

- **Card:** `t_ba39a9ec` (FIX-IB5) · **Data:** 2026-12-31 · **Revisão atendida:** R16 (`app\docs\fase-b\revisao-ib5-rolagem.md`, commit local `c0b1516`) — `AJUSTES — 0 B / 2 Atrito / 3 Polimento`.
- **Base:** `ffe2773` (HEAD ao começar; código do IB5 = `803c812`). **Commits locais, sem push.**
- **Veredito do R16 que se atende:** causa raiz e correção do IB5 **procedem** e não foram refeitas; o que reprovava era a **cobertura** (34/50 padrões, 1 linha redirecionada), o **teste a11y** (parada no penúltimo controle + asserção condicional), a **tabela × isolado** (12/180 células + jsonl append-only), a **safe-area** no AuthShell e o **`focusVisible:false`**.
- **Arquivos tocados (só os do destino):** `app\web\src\styles\auth.css`, `app\web\src\components\auth.jsx`, `app\web\src\App.jsx` (reset do scroller na troca de rota — achado da varredura nova), `app\web\test\rolagem.test.jsx`, `app\e2e\tests\16-rolagem.spec.mjs`, `evidencia\pos-fase-b\ib5-scroll-conta.md`, `evidencia\pos-fase-b\fixib5-r16.md` (este).
- **Fora do escopo (não tocado):** `app\server\`, `ux\`, `web\` do original, trabalho do IB4/FIX-IB3. Sem `kanban_create`.

---

## 1 · REV18-xx → o que foi feito

| Achado | Tipo | O que foi feito | Onde |
|---|---|---|---|
| REV18-01 | Atrito | **14 telas entraram** na varredura (seeds de sessão, nota e NPC); linha `player /c/:id/ficha` virou `/c/:id/ficha/:fid (jogador)`; alegação trocada por «48 padrões renderizáveis de 50 + 2 redirects» (`ROTAS`); tabela do `ib5-scroll-conta.md` regerada (**59 linhas × 4 = 236**, 236 OK) | `16-rolagem.spec.mjs:1-8,209-259,261-333`; `ib5-scroll-conta.md` §5 |
| REV18-02 | Atrito | Tab para no **último focável** (`/Minhas campanhas/i`, `Conta.jsx:144`); `h1.focoVisivel` virou asserção **estrita** (`expect(...).toBe(true)`) antes do outline | `16-rolagem.spec.mjs:456,482` |
| REV18-03 | P | Tabela §5 agora é da corrida **isolada**; `.ib5-rolagem/rolagem.jsonl` é **limpo por projeto/tipo** no início de cada teste do spec e cada linha leva `run` + `ts` (+ `scrollInicial`) | `16-rolagem.spec.mjs:39-46,340,392,369-378` |
| REV18-04 | P | `env(safe-area-inset-top)` no `.ms-auth-topo` e `env(safe-area-inset-bottom)` no `.ms-auth__principal` (base e `@container`) | `auth.css:38-44,50-51,82`; teste `rolagem.test.jsx:55-63` |
| REV18-05 | P | Removida a opção `focusVisible: false`; comentário explica a heurística de modalidade; teste de unidade trava a ausência da opção | `auth.jsx:13-18`; `rolagem.test.jsx:65-69` |

**Achados novos que a cobertura nova destapou (2) — ambos corrigidos:**

| # | Onde | Sintoma na varredura | Causa raiz | Correção |
|---|---|---|---|---|
| A | `16-rolagem.spec.mjs` (`medirNoNavegador` → `visivel`) | 4 telas reprovavam com «fim do conteúdo não fica visível após rolar até o fim: bottom=1588 vs área [105,720]» (`ficha/:fid/editar` e as 3 de nota) | o «último elemento» era um `<label>` dentro de `<details>` **fechado** («Mais opções», seções do editor de ficha): `getBoundingClientRect()` devolve caixa de conteúdo não renderizado (`checkVisibility() === false`), que nem entra no `scrollHeight` | `visivel()` passa a exigir `el.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })` (medido: `false` para conteúdo de `<details>` fechado, `true` para o `<summary>`) |
| B | `app\web\src\App.jsx` (efeito de rota) | `mobile 360 /c/:id/caderno/notas/:nid/editar` reprovava como «rolagem fantasma» (sh 1029, ch 681, `estourou=false`) | `/caderno/notas/:nid` → `/caderno/notas/:nid/editar` reutiliza o **mesmo componente** (`NotaGuarda key={sub2}`, mesma `key`): não remonta e **herdava o `scrollTop`** da tela anterior (o alerta do próprio IB5 §7/R-06) | `document.querySelectorAll('main#conteudo').forEach((el) => { el.scrollTop = 0 })` no efeito `[path, rota]`; a varredura agora grava `scrollInicial` e **falha** se alguma tela herdar scroll (0 em 236/236) |

---

## 2 · REV18-01 · Cobertura (34/50 → 48/50 renderizáveis + 2 redirects)

- **Contagem por script** (lendo `ROTAS` de `app\web\src\router.js:7-26` e os rótulos de `rotasDe`): **50 padrões** no router; **48** medidos; os únicos ausentes são `/setup` e `/primeiro-acesso`, que em `checarAcesso` (`router.js:129-132`) **só redirecionam**.
- **As 14 telas que faltavam** (todas na tabela nova, 4 medições cada):
  `anon` `/criar-conta/enviado`, `/esqueci-senha/enviado`;
  `gm` `/c/:id/ficha/:fid/editar`, `/c/:id/combate/iniciar`, `/c/:id/caderno/notas/nova`, `/c/:id/caderno/notas/:nid`, `/c/:id/caderno/notas/:nid/editar`, `/c/:id/caderno/sessoes/:sid`, `/c/:id/caderno/sessoes/:sid/editar`, `/c/:id/biblioteca/catalogo/:tipo/:slug` (`monsters/aboleth`), `/c/:id/biblioteca/npcs-da-mesa/:nid`, `/c/:id/biblioteca/minha/novo`, `/c/:id/biblioteca/minha/:nid`, `/c/:id/biblioteca/minha/:nid/editar`.
- **Seeds novos em `prepararCenario`** (`16-rolagem.spec.mjs:209-259`): sessão label (`POST /api/campaigns/:id/sessions`), nota pública vinculada à sessão (`POST …/notes`), NPC próprio (`POST /api/statblocks`) compartilhado com a mesa (`PUT …/statblocks/:nid/share` com `name`+`tags`). Sem seed, as telas de detalhe/edição cairiam em «não encontrado».
- **Linha duplicada:** `player /c/:id/ficha` é redirect (`Ficha.jsx:26`, `navegar(…, {substituir:true})` com 1 ficha) e media outra tela com números idênticos a `/c/:id/ficha/:fid`. Agora a linha do jogador mede **direto o destino** `/c/:id/ficha/:fid` (`state.characterId`) — sem duplicar e mantendo a cobertura do papel.
- **Sem resultados falsos:** as 14 mediram de verdade (ex.: `notas/:nid` 1280 863/615→248 e 360 1029/681→348; `ficha/:fid/editar` 2089/615→1474 e 3931/681→3250; `minha/novo` e `minha/:nid/editar` 2271/615→1656 e 2858/681→2177; `catalogo/monsters/aboleth` 995/615→380 e 1500/681→819). Todas usam os 3 shells já corrigidos — o contrato do shell confirma-se nas telas antes só declaradas.

## 3 · REV18-02 · Teste a11y estrito

- **Antes:** `:367` parava no 1º match de `/Termos de Serviço|Minhas campanhas/i` — «Termos de Serviço» é o **5º** Tab e «Minhas campanhas» (`Conta.jsx:144`) é o **6º/último**; `:344` era `if (h1.focoVisivel) expect(...)`.
- **Depois:** `if (/Minhas campanhas/i.test(f.txt) && f.topScroller > 0)` e
  `expect(h1.focoVisivel, 'h1 precisa casar :focus-visible no teclado').toBe(true)` **seguido** de `expect(h1.outline.startsWith('none')).toBe(false)` — se `:focus-visible` deixar de casar, o teste **falha** (não passa em silêncio).
- **Medido (4 cenários):** desktop 1280 `h1.focoVisivel=true`, `outline solid 2px`, Tab chega a «Minhas campanhas» com `scrollTop=349`; mobile 360 idem com `scrollTop=259`; `main#conteudo` `tabindex=-1`; Enter no skip-link foca `MAIN#conteudo` (`hash #conteudo`, `solid 2px`).

## 4 · REV18-03 · Tabela × spec isolado e jsonl

- **Identificação do jsonl antigo:** `.ib5-rolagem/rolagem.jsonl` estava com **368 linhas** = 180 antigas + 180 do rerun do R16 + 8 de a11y (append-only, gitignored por `app\e2e\.gitignore:5`) — exatamente o que o R16 apontou.
- **Correção:** cada teste do spec limpa **as linhas do seu projeto e do seu tipo** (`limparProjeto(projeto, 'sweep'|'a11y')`, `16-rolagem.spec.mjs:39-46`) antes de gravar e cada linha leva `run` (ISO do worker) + `ts` + `scrollInicial`. Um `test.beforeAll` global foi testado e **descartado**: com 2 projetos/retries o `beforeAll` roda por worker e apagava as linhas do outro projeto (observado: arquivo zerado após a corrida) — a limpeza por `(projeto, tipo)` resolve sem corrida.
- **Tabela:** a §5 do `ib5-scroll-conta.md` foi **regerada da corrida isolada** (`run=2026-12-31T23:24:23Z`, 240 linhas = 236 sweep + 4 a11y, 0 falhas). As 12 células `player` que o R16 viu divergir (vindas da suíte completa) agora são as do isolado: `player /campanhas` 664/744 (cabe), `player /c/:id/mesa` 615/681 (cabe — 1 evento), `player /c/:id/campanha` 615/681 (cabe), `player /conta/excluir` 1347/664→683 e 1542/744→798. Números idênticos entre temas escuro/claro em todas as 236.

## 5 · REV18-04 · Safe-area

`app\web\src\styles\auth.css` (mesmo padrão de `.pub-cab`/`.app-cab`/`.pub-corpo`, `viewport-fit=cover` em `index.html:5`):

- `.ms-auth-topo` (`:38-44`): `min-height: calc(var(--altura-cabecalho) + env(safe-area-inset-top, 0px)); padding: env(safe-area-inset-top, 0px) var(--esp-4) 0;`
- `.ms-auth__principal` (`:50-51`): `padding: var(--esp-4) var(--esp-4) calc(var(--esp-4) + env(safe-area-inset-bottom, 0px))`
- `@container (min-width: 720px)` (`:82`): `padding: var(--esp-4) var(--esp-5) calc(var(--esp-3) + env(safe-area-inset-bottom, 0px))`

**Re-medido:** `env()` é 0 px em Chromium desktop → as 236 células saem **idênticas** (ex.: `/conta` 1019/664→355 e 1003/744→259); nenhum scroll fantasma novo. Em iOS o último link («Minhas campanhas») ganha a folga do home indicator — **NV** em aparelho real.

## 6 · REV18-05 · `focusVisible: false`

- **Medido neste Chromium (Playwright 1.66.1, Chromium 161.0.8219.4, headless):** `h1[tabindex=-1].focus({preventScroll:true, focusVisible:false})` → `:focus-visible` **false**; `focus({preventScroll:true})` → **true**. Ou seja: aqui a opção **teve** efeito (o R16 mediu outro build/158 onde não teve) — mas é opção **experimental, fora do padrão e não portável**.
- **Correção:** `el.focus({ preventScroll: true })` sem a opção; comentário (`auth.jsx:13-18`) diz que o anel no load depende da **heurística de modalidade** e que `:focus-visible` (auth.css) cobre o teclado.
- **Teste:** o antigo `expect(h1FocoVisivel).toBe(false)` no load virou **coerência** (`rolagem.test.jsx` + `16-rolagem.spec.mjs:403-419`): `main#conteudo` `tabindex=-1`, `document.activeElement` é o `h1`, e o outline do load é exatamente o de `:focus-visible` (`outline none ⇔ !focoVisivel`). No harness (sem interação de ponteiro) o h1 casa `:focus-visible` → mostra anel `solid 2px`; chegando por clique de mouse a modalidade é ponteiro → sem anel. **Unidade:** `focusVisible:` ausente em `auth.jsx` (`rolagem.test.jsx:65-69`).

---

## 7 · Testes e medições — rodados de verdade

| Suíte | Comando | Resultado |
|---|---|---|
| Web (Vitest/jsdom) | `cd app\web && npm test` | **19 arquivos · 191/191 passaram** (IB5 era 19/188; +3 testes em `test/rolagem.test.jsx`: safe-area, `focusVisible` ausente, reset do scroller) |
| Build | `cd app\web && npm run build` | ok (`built in 292ms`, PWA `sw.js` recalculado) |
| E2E `16-rolagem` (final) | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/16-rolagem.spec.mjs` | **8 passed (4 testes × 2 projetos) em 4,3 min**; sweep **236/236 OK**; a11y 4/4 cenários |
| E2E `16-rolagem` (a11y isolado) | `… -g "acessibilidade"` | **2 passed (10,4 s)** — validação antes da corrida final |
| Varredura | `.ib5-rolagem/rolagem.jsonl` (`run=2026-12-31T23:24:23Z`) | 240 linhas = 236 sweep (**236 OK, 0 falha**, `scrollInicial=0` em 236/236) + 4 a11y |

**Cobertura contra `ROTAS`:** 50 padrões = 48 medidos + 2 redirects (`/setup`, `/primeiro-acesso`); `404` e a linha do jogador em `/c/:id/ficha/:fid` completam as 59 linhas (59 × 4 = 236).

**Regressão de antes/depois (o teste pega o defeito):**
- O sweep antigo (34/45) **não** via nenhuma das 14 telas; com as 14 dentro, ele reprovou de verdade 4 telas (achado A — falso negativo do medidor) e 1 tela (achado B — **bug real** de retenção de scroll entre rotas irmãs, corrigido em `App.jsx`). Ambos os testes passaram a pegar o defeito: `checkVisibility()` e a asserção `scrollInicial === 0`.
- As asserções do a11y agora **falham** se `/Minhas campanhas/i` sumir do Tab, se `:focus-visible` deixar de casar no teclado, ou se o anel do load deixar de seguir `:focus-visible`.

## 8 · Não verificado / ressalvas

- **iOS/Safari/Android reais** (safe-area real, `100dvh`, teclado virtual, `overscroll-behavior`): `[NV]` — só Chromium 161/Playwright; `env()` = 0 no desktop.
- **E2E suíte completa (148)**: **não reexecutada** nesta correção (só `16-rolagem`, 8/8). O reset do scroller em `App.jsx` é o único toque em arquivo compartilhado; `npm test` 191/191 cobre o contrato.
- **Leitor de tela real, zoom 200%, alto contraste**: `[NV]`.
- **`checkVisibility()`**: usado no medidor do e2e (Chromium ≥ 105) — não é código de produto; browsers antigos sem a API caem no critério anterior (rect + display/visibility/opacity).
- **Duplicação de `limparProjeto`**: roda antes de cada teste do spec; se um retry de um projeto rodar, só as linhas daquele projeto/tipo são refeitas.

---

SOURCES (LAYER 2 NAVIGATION)

```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\revisao-ib5-rolagem.md
 -> R16: REV18-01…05 (o que reprovava), arquivo:linha e correção mínima
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\ib5-scroll-conta.md
 -> IB5 atualizado: causa raiz, tabela 59×4 (236 OK) da corrida isolada, a11y e testes
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\16-rolagem.spec.mjs
 -> :36 limparProjeto; :60 checkVisibility; :194 seeds sessão/nota/NPC; :268-320 rotasDe (48 padrões + 404 + player ficha/:fid); :366-375 scrollInicial; :456/:482 a11y estrito
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\auth.css
 -> :38-44 safe-area topo; :50-51 e :82 safe-area rodapé (base e @container)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\auth.jsx
 -> :13-18 foco do h1 sem focusVisible (REV18-05)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\App.jsx
 -> :162-170 reset de main#conteudo.scrollTop na troca de rota (R-06)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\rolagem.test.jsx
 -> :55 safe-area; :65 focusVisible ausente; :71 reset do scroller
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\.ib5-rolagem\rolagem.jsonl
 -> 240 linhas da corrida final (gitignored; 236 sweep + 4 a11y, run/ts por linha)
```
