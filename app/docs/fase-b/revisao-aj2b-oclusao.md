# R-AJ2b · Re-review curto do FIX-AJ2 — REV27-01…06 (diálogo em folha × teclado)

- **Card:** R-AJ2b (`t_e9476651`) · **Data:** 01/01/2027 (BRT) · **Revisão atendida:** R-AJ2 (`app\docs\fase-b\revisao-aj2-oclusao.md`, veredito **AJUSTES — 0 B / 1 A / 5 P**, REV27-01…06).
- **FIX-AJ2:** commit `11e6cb3` («fix(web): dialogo em folha respeita --vvh (teclado) + ajustes do R-AJ2», pai `0feb6fb`, 6 arquivos, **+394/−15**) + evidência `evidencia\pos-fase-b\fixaj2-r27.md` (192 linhas).
- **HEAD revisado:** `fa9a8ae` no início do card → `b86b8f0` no fechamento (a árvore é compartilhada: `0feb6fb` catálogo PT, `fa9a8ae` PU4/server, `9baddfd`/`13cca86`/`a63f29e`/`b86b8f0` docs de outros cards). **O código do fix é o mesmo em todos:** `git diff 11e6cb3..b86b8f0 -- app/web/src/styles/app.css app/web/src/viewport.js app/web/test/aj2-viewport.test.jsx app/e2e/tests/16-rolagem.spec.mjs app/e2e/tests/13-exclusao.spec.mjs evidencia/pos-fase-b/aj2-excluir-oclusao.md evidencia/pos-fase-b/fixaj2-r27.md` = **vazio**.
- **Método:** cópia isolada do HEAD (`git archive HEAD app` → `…\profiles\reviewer\cache\scratch\r-aj2b`, `node_modules` por junção — a árvore é compartilhada): `cd app\web && npm test`, `npm run build`, e2e **16-rolagem + 13-exclusao** juntos (2 projetos), e **sonda própria** `zz-probe-aj2b.spec.mjs` (2 testes + 1 de falsificação × 2 projetos = **6 passed**, 18,6 s) medindo a folha «Dado» (Mesa) e o diálogo «Criar campanha». Nada do produto foi alterado; `web\` do original não lido nem tocado; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito do FIX-AJ2: **APROVADO**

**6 de 6 confirmados — 0 abertos.** REV27-01…05 **CORRIGIDOS** (código + medição própria), REV27-06 **confirmado sem resíduo** (o commit novo não carregou arquivo alheio).

---

## 2 · Por achado

### REV27-01 · Atrito → **CORRIGIDO**

**Onde:** `app\web\src\styles\app.css:131` (`dialog.ms-dialogo{ bottom: calc(100dvh - var(--vvh, 100dvh)); margin-block: auto }`), `:137` (folha com o mesmo `bottom`), `:138` (folha **sem** `88dvh`: `max-height: calc(var(--vvh, 100dvh) - 16px)`); `app\web\src\styles\ds.css:736` intacto; `ui.jsx:251-290` intacto; teste e2e novo `app\e2e\tests\16-rolagem.spec.mjs:717-802`; guarda de CSS no unit `app\web\test\aj2-viewport.test.jsx:157-172` (`88dvh` não pode voltar).

**Medição própria (Chromium/Playwright 1.66.1, cópia isolada; `__vvFake.definir(limite)`; 2 temas idênticos — escuro = claro; y em px):**

| Projeto | Estado | `--vvh` | `bottom` (computado) | diálogo (y, h) | campo «Expressão» (y) | [Cancelar] / [Usar] (y) | `elementFromPoint` | ≤ `--vvh` |
|---|---|---|---|---|---|---|---|---|
| mobile 360×800 | teclado fechado | `800px` | `0px` | 364–800 (437) | 466–514 | 735–783 | botão / botão | sim (800) |
| mobile 360×800 | **teclado 496** | **`496px`** | **`304px`** | **60–496 (437)** | **162–210** | **431–479** | **botão / botão (próprio)** | **sim (496)** |
| mobile 360×800 | teclado fechou | `800px` | `0px` | 364–800 (437) | 466–514 | 735–783 | botão / botão | sim (800) |
| desktop 1280×720 | teclado fechado | `720px` | `0px` | **175–546 (371)** | 277–325 | 477–525 | botão / botão | sim (720) |
| desktop 1280×720 | **teclado 446** | **`446px`** | **`274px`** | **38–409 (371)** | **140–188** | **340–388** | **botão / botão (próprio)** | **sim (446)** |
| desktop 1280×720 | teclado fechou | `720px` | `0px` | 175–546 (371) | 277–325 | 477–525 | botão / botão | sim (720) |

- **`elementFromPoint` no centro de cada ação é o próprio `button.ms-btn`** (`alvoEhOProprio: true`) — e o do campo é o próprio `input.ms-campo__entrada` — nos 2 temas, nos 2 viewports e nos 3 estados. `bodyH` acompanha (`496`/`446`/`800`/`720`), `--vvh` idem.
- **Desktop 1280 sem teclado continua centralizado:** 175–546, `margin-top = margin-bottom = 174.5px`, centro 360 = `innerHeight/2` (720/2) → idêntico ao número da revisão R-AJ2 §3.7. Com teclado 446 o centro é 223 = 446/2 (centralizado na área visível). Na folha 360 o `margin-top 363,5` ancorou no fundo da área visível (60–496 com teclado; 364–800 sem — o mesmo de antes do fix).
- **Fechou o teclado:** volta exatamente ao estado base (números idênticos).
- **Corrida real do e2e** («FIX-AJ2 · diálogo em folha (Mesa «Dado») respeita --vvh…», `16-rolagem.spec.mjs:717-802`): 4 execuções (2 vp × 2 temas) passed, com os mesmos números no log `AJ2DIALOGO` (360: 60–496, campo 162–210, ações 431–479; 1280: 38–409, 140–188, 340–388; base 364–800 / 175–546; `hitOk:true` com `coberto: button.ms-btn`).
- **Falsificação (o erro pegaria a regressão):** na sonda, com o CSS de antes injetado (`dialog.ms-dialogo{bottom: revert !important}` + folha `max-height: 88dvh`), o mesmo medir reprova — 360 teclado 496 → diálogo **364–800**, campo **466–514 atrás**, ações **735–783 atrás**; 1280 teclado 446 → **175–546**, ações **477–525 atrás**. Bate com o pré-fix da R-AJ2 §3.7 (o «RED»).
- **Diálogo não-folha («Criar campanha», `/campanhas`)** — sonda própria: 1280 base 212–508 (centro 360) → teclado 446 → **75–371** (centro 223); 360 base 241–560 → teclado 496 → **89–408** (centro 248). Confere com o §1.2 da evidência.
- **Evidência corrigida:** `evidencia\pos-fase-b\aj2-excluir-oclusao.md:74` (os diálogos = ressalva do que o AJ-2 não cobria, com o fix citado) e `:189` (a varredura mede o `<main>`, não a top layer).

### REV27-02 · Polimento → **CORRIGIDO**

`evidencia\pos-fase-b\aj2-excluir-oclusao.md:195`: **241 → 244/244** (`24 arquivos / 244 testes, 244 passed`) + nota «No HEAD do FIX-AJ2 (01/01/2027): 25 arquivos / 255 testes, 255 passed». Reconferido por mim na cópia isolada do HEAD: `cd app\web && npm test` → **25 arquivos / 255 testes, 255 passed** (15,60 s). O único `241` que sobrou é o da **nota histórica** («o 241 registrado aqui estava defasado»), não uma alegação. A mensagem do commit `d6d4a3d` não é reescrita (nota registrada), como a revisão já previa.

### REV27-03 · Polimento → **CORRIGIDO** (ramo agora alcançável)

`app\e2e\tests\16-rolagem.spec.mjs:191-206`: `doScroller = focaveis.filter(el => scEl.contains(el))` (`:196`, **sem** o filtro `dentro`), `ult` = o de maior `bottom` (`:197`), e `:204` calcula `dentro` contra a `area` (scroller ∩ main ∩ viewport) — `:206` `if (!oclusao.ultimoFocavel.dentro) falhas.push('controle do fim fora da área visível…')` **pode disparar** (antes `ultimoFocavel` saía de `doFim`, já filtrado por `dentro`, e o ramo era inalcançável). Cabeçalho do spec atualizado (`:21-25`). **Corrida real:** sweep **236/236 ok · 0 falhas de oclusão · 650 controles** e `ultimoFocavel` presente nas **236 linhas com `dentro:true`** (0 `null`, 0 `false`) — o critério novo não reprova tela legítima e deixou de ser asserção vazia.

### REV27-04 · Polimento → **CORRIGIDO**

`app\e2e\tests\16-rolagem.spec.mjs:650-668` (`medir` do teste do teclado): scroller = o de **maior intervalo de rolagem** (`sort` por `scrollHeight − clientHeight`, `:656-659`; antes `.find` = 1º do DOM); visíveis com `checkVisibility` + `.ms-sr/.sr/.ms-sprite/[hidden]` (`:661-666`, como o sweep); «último controle» = o de **maior `bottom`** entre os focáveis do `main` (`:668`; antes `foco[foco.length - 1]`); o scroller escolhido é logado (`:677`, `s.id || s.className`). **Corrida real (20/20):** `/entrar`, `/trocar-senha`, `/conta/excluir`, `ajustes` → `conteudo`; `/mesa` → `feed-mesa` com último **«Rolar»** (compositor) 375–423 (360) / 354–402 (1280); `/conta/excluir` «Cancelar» 376–424 / 365–413; `ajustes` «Ajuda → Este dispositivo» 369–413 / 374–418 — todos `acima:true hitOk:true`. Bate com o §4 da evidência.

### REV27-05 · Polimento → **CORRIGIDO**

`app\web\src\viewport.js:34-41`: `scale > 1.01` → `const base = ultimaAltura || Math.floor(window.innerHeight || 0)`; se `base > 0` grava `--vvh` = base, fixa `ultimaAltura` e devolve base (a **1ª chamada já com zoom** usa a viewport de layout, não a altura zoomada; antes a guarda só atuava com `ultimaAltura` preenchida). `:59` segue registrando `visualViewport.scroll`. **Unit:** `app\web\test\aj2-viewport.test.jsx:82-97` (pinça na 1ª chamada: `fakeVV(400,2)` + `innerHeight 800` → `800px`; `definir(360, 2.5)` → `800px`; `definir(800, 1)` → `800px`) e `:113-129` (`rolar()` dispara **só** `scroll`; espia `addEventListener` com `resize`+`scroll`; `rolar(480)` → `480px`; `desligar()` → não muda mais) e `:33-36` (`rolar` no fake). `npx vitest run test/aj2-viewport.test.jsx` → **10/10** (era 7).

### REV27-06 · Polimento (higiene) → **CONFIRMADO SEM RESÍDUO**

`git show --name-only 11e6cb3` = exatamente os **6 arquivos do card** (`app\web\src\styles\app.css`, `app\web\src\viewport.js`, `app\web\test\aj2-viewport.test.jsx`, `app\e2e\tests\16-rolagem.spec.mjs`, `evidencia\pos-fase-b\aj2-excluir-oclusao.md`, `evidencia\pos-fase-b\fixaj2-r27.md`) — nenhum arquivo de outro card (`contrato-api.md`/`revisao-aj1-ajuda.md` não voltaram). `git diff 11e6cb3..HEAD` nos arquivos do fix = vazio. Nada a fazer.

---

## 3 · HEAD, números e o que não verifiquei

- **HEAD no início:** `fa9a8ae` → **no fechamento:** `b86b8f0` (outros cards commitaram no meio: `0feb6fb`, `fa9a8ae`, `9baddfd`, `13cca86`, `a63f29e`, `b86b8f0`). **Fix:** `11e6cb3` (pai `0feb6fb`). `git diff 11e6cb3..b86b8f0 -- <7 arquivos do fix>` = **vazio**.
- **Números (cópia isolada do HEAD, 01/01/2027):**

| Verificação | Resultado |
|---|---|
| `cd app\web && npm test` | **25 arquivos / 255 testes, 255 passed** (15,60 s) |
| `npx vitest run test/aj2-viewport.test.jsx` | **10/10** (1,27 s) |
| `npm run build` (raiz de `app`) | ok — `✓ built in 394ms`, `sw.js versão 8446504d7715 · 30 arquivos no precache`; CSS gerado tem `dialog.ms-dialogo{bottom:calc(100dvh - var(--vvh,100dvh));margin-block:auto}` e a folha sem `88dvh` |
| e2e `16-rolagem` + `13-exclusao` juntos (2 projetos, `E2E_SKIP_BUILD=1`) | **18 passed (4,5 min)** — 16-rolagem 12/12 (6 testes × 2 projetos) + 13-exclusao 6/6 |
| ↳ sweep de oclusão (`.ib5-rolagem/rolagem.jsonl`) | **236/236 ok · 0 falhas de oclusão · 650 controles** · `ultimoFocavel.dentro:true` em 236/236 (0 `null`); 240 linhas = 236 + 4 de a11y. O total de controles varia com o seed (**650** aqui, 658 na corrida do fix, 650 na R-AJ2) |
| ↳ `AJ2TECLADO` (teclado virtual) | **20/20** (`--vvh`/`body` 496 (360) e 446 (1280); `acima:true hitOk:true`) |
| ↳ `AJ2DIALOGO` (folha «Dado» × `--vvh`) | **4/4** (2 vp × 2 temas × 3 estados), números da tabela acima |
| sonda própria `zz-probe-aj2b` (folha «Dado» + «Criar campanha» + falsificação; 2 projetos) | **6 passed (18,6 s)** |

- **O que não verifiquei (`[NV]`):** aparelho físico (iPhone/Safari, Android/Chrome, teclado real, momentum); `--vvh` com `visualViewport` **real** + CDP `Emulation.setPageScaleFactor` (só o unit novo cobre a 1ª chamada com zoom — a R-AJ2 mediu o CDP no comportamento anterior); *panning* iOS (`offsetTop > 0`) e barra inferior fora da `visualViewport`; Firefox/WebKit; outros diálogos além de «Dado» (folha, Mesa) e «Criar campanha» (não-folha, `/campanhas`) — todos passam pelo mesmo `Dialogo`/`dialog.ms-dialogo`; e2e de outros números (03/07/11/12/17/20 e o restante da suíte); o «RED» por checkout do pai (emulei injetando o CSS antigo na sonda — reproduziu 364–800 / 175–546, campo e ações atrás do teclado).

---

## 4 · Commit desta revisão

`docs(review): re-review do FIX-AJ2 (oclusao diaglogo)` — **local, sem push**. Arquivo: `app\docs\fase-b\revisao-aj2b-oclusao.md`.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\revisao-aj2-oclusao.md
 -> :28-40 REV27-01; :42-45 REV27-02; :47-50 REV27-03; :52-55 REV27-04; :57-60 REV27-05; :62-65 REV27-06; :182-193 §3.7 (medições pré-fix 364–800 / 175–546)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixaj2-r27.md
 -> :10-66 REV27-01 (tabela §1.1; §1.2 não-folha 212–508/75–371 e 241–560/89–408); :67-69 guarda no unit; :73-75 REV27-02; :79-87 REV27-03; :91-99 REV27-04; :103-126 REV27-05; :130-132 REV27-06; :136-148 testes; :152-157 [NV]
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\app.css
 -> :123-130 comentário do fix; :131 dialog.ms-dialogo (bottom + margin-block:auto); :132-133 max-height --vvh; :137 folha (bottom); :138 folha (max-height --vvh; 88dvh removido)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\viewport.js
 -> :34-41 guarda de pinça (1ª chamada usa window.innerHeight); :59 ouvinte visualViewport.scroll
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\aj2-viewport.test.jsx
 -> :33-36 rolar() no fake; :82-97 pinça na 1ª chamada; :113-129 ouvinte scroll; :157-172 contrato de CSS do diálogo
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\16-rolagem.spec.mjs
 -> :21-25 cabeçalho da oclusão; :191-206 ultimoFocavel (REV27-03; :196 doScroller; :204 dentro; :206 ramo); :650-668 medir do teclado (REV27-04; :656-659 scroller; :661-666 visivel; :668 ult); :677 log do scroller; :717-802 teste «FIX-AJ2 · diálogo em folha…»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\aj2-excluir-oclusao.md
 -> :74 ressalva dos diálogos (REV27-01); :189 ressalva da varredura/top layer; :195 244/244 + 25/255 (REV27-02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\ui.jsx
 -> :251-290 Dialogo (showModal; folha/largo) — não alterado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\ds.css
 -> :736 dialog.ms-dialogo{margin:auto} — não alterado (app.css carrega depois no index.html:37-38)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Mesa.jsx
 -> :298-313 folha «Dado» (input[name=expr], [Cancelar]/[Usar])
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Publicas.jsx
 -> :562/:584 botão «Criar campanha»; :609-624 Dialogo «Criar campanha» (não-folha)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj2b\
 -> cópia isolada do HEAD (b86b8f0): npm test, build, e2e 16+13, sonda zz-probe-aj2b.spec.mjs
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj2b-out\e2e.log
 -> corrida real: 18 passed (4.5m); AJ2DIALOGO 4×; AJ2TECLADO 20×; IB5ROLO 240 linhas
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj2b-out\probe.log / probe5.log
 -> sonda própria: folha «Dado» (2 vp × 2 temas × 3 estados), «Criar campanha» (não-folha), falsificação com CSS antigo (RED: 364–800 / 175–546)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj2b-out\dialogos.jsonl / teclado.jsonl
 -> extrações da corrida real (AJ2DIALOGO / AJ2TECLADO)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj2b\app\e2e\.ib5-rolagem\rolagem.jsonl
 -> sweep re-executado pelo 16-rolagem: 236/236 ok, 650 controles, 0 falhas, ultimoFocavel dentro 236/236
```
