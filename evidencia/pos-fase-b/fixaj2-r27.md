# FIX-AJ2 · Ajustes do R-AJ2 — REV27-01 (diálogo em folha atrás do teclado) + REV27-02…05

- **Card:** FIX-AJ2 (`t_db96177e`) · **Data:** 01/01/2027 (BRT) · **Revisão atendida:** R-AJ2 (`app\docs\fase-b\revisao-aj2-oclusao.md`, veredito **AJUSTES — 0 B / 1 A / 5 P**; commits locais `2038b9b`/`6144441`).
- **Base:** HEAD `760bf5a` (`docs(review): revisao do AJ-2`) — a árvore é compartilhada e o HEAD andou por outros cards (`570a312`, `4f4cf9a`, …); nada de outro card foi tocado.
- **DESTINO editado (6 arquivos):** `app\web\src\styles\app.css`, `app\web\src\viewport.js`, `app\web\test\aj2-viewport.test.jsx`, `app\e2e\tests\16-rolagem.spec.mjs`, `evidencia\pos-fase-b\aj2-excluir-oclusao.md` e este arquivo (novo). `app\web\src\components\ui.jsx` / `ds.css` / `13-exclusao.spec.mjs` **não** precisaram de mudança (o fix é 100 % CSS + JS do viewport).
- **Não tocado:** `app\server\`, `ux\`, `web\` do original (somente leitura), `app\web\dist` (build não versionado); sem `kanban_create`; commit local, sem push.

---

## 1 · REV27-01 (Atrito) — diálogo em folha atrás do teclado

**Causa (confirmada):** `dialog.ms-dialogo` é modal → `position:fixed` na **top layer** e o UA o posiciona contra a viewport de **layout** (`100dvh` = 800/720), que **não** encolhe com o teclado virtual. O `--vvh` (escrito por `viewport.js`) só limitava `max-height` (`app.css:123-124`) e o `max-height:88dvh` da folha (`app.css:129`, hoje `:138`) ignorava `--vvh` — a caixa continuava ancorada no fundo da viewport de layout. **Pré-existente** (idêntico antes do AJ-2).

**Correção (na mesma causa — CSS puro, `app\web\src\styles\app.css:123-139`):**

```css
dialog.ms-dialogo{ bottom: calc(100dvh - var(--vvh, 100dvh)); margin-block: auto; }   /* :131 */
@media (max-width: 600px){
  dialog.ms-dialogo.ms-dialogo--folha{ …; bottom: calc(100dvh - var(--vvh, 100dvh)); }              /* :137 */
  dialog.ms-dialogo.ms-dialogo--folha .ms-dialogo__caixa{ …; max-height: calc(var(--vvh, 100dvh) - 16px); } /* :138 — era 88dvh */
}
```

- O UA já dá `inset-block-start:0` ao modal: com `bottom: calc(100dvh - var(--vvh))` e `margin-block:auto` a caixa passa a ser centrada em **0…`--vvh`**; a folha (≤600 px, `margin: auto 0 0`) encosta no **fundo da área visível** (antes: fundo da viewport de layout).
- Sem JS / sem `--vvh`: o fallback `100dvh` zera o deslocamento (`bottom:0`) → comportamento de antes. No desktop `--vvh == 100dvh` → `bottom:0px` medido → **diálogos idênticos a hoje** (ver §1.1).
- Nada de `position:fixed` novo, nada escondido, nenhum JS novo. `ui.jsx` (`Dialogo`, `showModal`) intacto.

### 1.1 · Medição — folha «Dado» da Mesa (`16-rolagem.spec.mjs` «FIX-AJ2 · diálogo em folha (Mesa «Dado») respeita --vvh: campo e ações acima do teclado»)

`__vvFake.definir(limite)` (teclado emulado pela `visualViewport`, AC-010/TO-30), `limite = alturaComTeclado` = **496** (360×800) e **446** (1280×720); 2 temas (escuro = claro); `elementFromPoint` no centro do botão. Valores de `getBoundingClientRect` (y em px).

| Projeto | Estado | `--vvh` | `bottom` computado | diálogo (y, h) | campo «Expressão» (y) | [Cancelar] / [Usar] (y) | hit-test nas ações | ≤ área visível |
|---|---|---|---|---|---|---|---|---|
| mobile 360×800 | teclado fechado | `800px` | `0px` | 364–800 (437) | 466–514 | 735–783 | botão / botão | sim (800) |
| mobile 360×800 | **teclado 496** | **`496px`** | **`304px`** | **60–496 (437)** | **162–210** | **431–479** | **botão / botão** | **sim (496)** |
| mobile 360×800 | teclado fechou | `800px` | `0px` | 364–800 (437) | 466–514 | 735–783 | botão / botão | sim (800) |
| desktop 1280×720 | teclado fechado | `720px` | `0px` | **175–546 (371)** | 277–325 | 477–525 | botão / botão | sim (720) |
| desktop 1280×720 | **teclado 446** | **`446px`** | **`274px`** | **38–409 (371)** | **140–188** | **340–388** | **botão / botão** | **sim (446)** |
| desktop 1280×720 | teclado fechou | `720px` | `0px` | 175–546 (371) | 277–325 | 477–525 | botão / botão | sim (720) |

- **Antes do fix** (mesma sonda, 364–800 / 175–546) → **depois**: 60–496 (360) e 38–409 (1280, **centralizado** em 0…446 como no desktop). O campo e o par [Cancelar]/[Usar] saíram de **atrás do teclado** (antes 466–514 / 735–783 com área visível 496; 477–525 com área 446).
- **Desktop sem teclado inalterado:** 175–546 (h 371) = exatamente o número da revisão R-AJ2 §3.7 → `margin-block:auto` + `bottom:0` não movem nada; o diálogo nunca sai da tela (`top ≥ 0`, `bottom ≤ --vvh`).
- `body` acompanha (`496`/`446`, `--vvh` idem) — contrato do AJ-2 preservado.

**RED → GREEN (executado):** com `app\web\src\styles\app.css` revertido (só o CSS do diálogo), `dist` recompilado e o mesmo teste:

```
Error: escuro: diálogo atrás do teclado (área visível 446) {"txt":"Dado…","top":175,"bottom":546,"h":371,"acima":false,…} bottom=0px
Error: escuro: diálogo atrás do teclado (área visível 496) {"txt":"Dado…","top":364,"bottom":800,"h":437,"acima":false,…} bottom=0px
```

(2 projetos × 2 temas falham; `acima:false`; `bottom=0px`). Com o CSS do fix: **2 passed** (o teste roda 2 temas dentro de cada projeto). O `dist` foi recompilado com o fix e reconferido verde.

### 1.2 · Diálogo **não-folha** («Criar campanha», `/campanhas` — o único `Dialogo` sem `folha` do app)

Sonda própria (temporária, removida) com o mesmo fake, `__vvFake.definir(limite)`: `--vvh`/`body` idem; `bottom` computado `274px` (1280) / `304px` (360).

| Projeto | Estado | diálogo (y, h) | campo «Nome da campanha» | ações (y) |
|---|---|---|---|---|
| 1280×720 | sem teclado | 212–508 (297) | 371–419 | 439–487 |
| 1280×720 | teclado 446 | **75–371 (297)** | 234–282 | 302–350 |
| 360×800 | sem teclado | 241–560 (319) | 423–471 | 491–539 |
| 360×800 | teclado 496 | **89–408 (319)** | 271–319 | 339–387 |

Antes ficava em 212–508 (área 446) e 241–560 (área 496) — ou seja, o `dialog.ms-dialogo` base também era afetado e também foi corrigido; sem teclado, `bottom:0` mantém o centro de hoje.

### 1.3 · Guarda no unit (`app\web\test\aj2-viewport.test.jsx`)

Teste novo de contrato de CSS (lê `app.css` sem comentários): `dialog.ms-dialogo{ bottom: calc(100dvh - var(--vvh, 100dvh)); margin-block: auto }`, ausência de `88dvh`, e a folha com `max-height: calc(var(--vvh, 100dvh) - 16px)` + `margin: auto 0 0` + o mesmo `bottom`.

---

## 2 · REV27-02 (Polimento) — contagem do `npm test` na evidência do AJ-2

`evidencia\pos-fase-b\aj2-excluir-oclusao.md:195`: **241 → 244** (`24 arquivos / 244 testes, 244 passed` — número reconferido pela revisão no `d6d4a3d`) + nota com o número do HEAD do FIX-AJ2 (abaixo). A mensagem do commit `d6d4a3d` não é reescrevível; fica a nota. No `.md` os demais `241` eram de outros cards/arquivos.

---

## 3 · REV27-03 (Polimento) — `ultimoFocavel` com ramo inalcançável (`16-rolagem:190-200`)

**Antes:** `ultimoFocavel = doFim[0]`, e `doFim` já vinha filtrado por `dentro` → `dentro` era sempre `true` e o `if (!…dentro) falhas.push(…)` nunca disparava.

**Agora (`16-rolagem.spec.mjs:191-205`):** o «último focável» é o **controle mais ao pé do DOM dentro do scroller que rolou** (`focaveis.filter(el => scEl.contains(el))`, ordenado por `bottom` desc — **sem** o filtro `dentro`), e aí sim exige `top ≥ area.top-1 && bottom ≤ area.bottom+1`; senão falha com `controle do fim fora da área visível depois de rolar até o fim: …`. Comentário do cabeçalho do spec atualizado (`:21-28`).

**Verificado na corrida real:** varredura **236/236 OK · 0 falhas · 658 controles verificados · `ultimoFocavel.dentro = true` em 236/236** (0 `null`). Ou seja, o critério novo é satisfeito em todas as rotas (não é asserção vazia) e não reprovou nenhuma tela legítima.

> Nota de critério: `scEl.contains(el)` evita falso positivo onde `main` tem **outro** bloco fora do scroller (Mesa: compositor abaixo do feed) — ali o último focável do feed é o que rola até o fim; o compositor é medido pelo bloco de oclusão/teclado.

---

## 4 · REV27-04 (Polimento) — critério do scroller no teste do teclado (`16-rolagem:643-650`)

**Antes:** scroller = `[...document.querySelectorAll('*')].find(overflow auto|scroll && sh>ch+1 && ch>80)` (**1º do DOM**) e «último controle» = `foco[foco.length - 1]` (**último do DOM**).

**Agora (`16-rolagem.spec.mjs:641-676`, `medir`):** scroller = o de **maior intervalo de rolagem** (`scrollHeight − clientHeight`, o critério do sweep) e «último controle» = o **mais ao pé por `bottom`** entre os focáveis visíveis do `main` (`checkVisibility` + `.ms-sr/[hidden]`, como no sweep) — na Mesa é o botão «Rolar» do compositor (abaixo do feed), não mais «o último do DOM» por acaso. O scroller escolhido continua logado (`AJ2TECLADO … "scroller":"feed-mesa"` / `"conteudo"` / `null`).

**Log da corrida real (20/20, 2 temas × 5 rotas × 2 vp):** `/entrar` e `/trocar-senha` → `conteudo`; `/conta/excluir` → `conteudo`, último «Cancelar» 376–424 (360) / 365–413 (1280); `/campanha/ajustes` → `conteudo`, «Ajuda → Este dispositivo» 369–413 / 374–418; `/mesa` → `feed-mesa`, **«Rolar»** 375–423 (360) / 354–402 (1280) — todos `acima:true` e `hitOk:true` (antes o último do DOM na Mesa era outro controle).

**Ajuste encontrado na hora:** com o critério restrito ao conteúdo do scroller, na Mesa **desktop** com teclado (446) o feed tem só 135 px de altura e **nenhum** focável dentro da área (todo o conteúdo com botões fica acima do topo do feed, sob `.mesa-sub`/cabeçalho) → a asserção seria pulada; por isso o «último controle» é o mais ao pé do **`main`** (o que o polegar alcança), coerente com a pergunta do teste («o último controle fica acima do teclado»).

---

## 5 · REV27-05 (Polimento) — `viewport.js`: pinça na 1ª chamada + ouvinte `scroll` sem teste

**`app\web\src\viewport.js:34-45` (`aplicarAlturaVisivel`)** — a guarda de pinça valia só com `ultimaAltura` preenchida:

```js
if (vv && typeof vv.scale === 'number' && vv.scale > 1.01) {
  const base = ultimaAltura || Math.floor(window.innerHeight || 0)   // 1ª chamada já com zoom = viewport de layout
  if (base > 0) {
    if (base !== ultimaAltura) raiz.style.setProperty('--vvh', base + 'px')
    ultimaAltura = base
    return base
  }
}
```

- Página aberta já com zoom (ou rotação durante a pinça): antes gravava a altura **zoomada** (ex.: 400 em vez de 800); agora usa `window.innerHeight` (viewport de **layout**, imune ao zoom de pinça) e o mantém enquanto `scale > 1.01`; ao voltar `scale 1` segue a `visualViewport` normalmente.
- **Unit novo** (`aj2-viewport.test.jsx` «zoom por pinça já na 1ª chamada…»): `fakeVV(400, 2)` + `innerHeight` 800 → `800px`; `definir(360, 2.5)` → `800px`; `definir(800, 1)` → `800px`.

**Ouvinte `visualViewport.scroll` (`viewport.js:59`)** — antes nenhum teste o exercitava (o fake só disparava `resize`):

- `fakeVV()` ganhou `rolar(h, s)` (dispara **só** `scroll` na `visualViewport`, sem `resize` nem `window.resize`).
- **Unit novo** («o ouvinte `visualViewport.scroll` também aplica --vvh … e desliga junto»): espia `addEventListener` (`resize` **e** `scroll` registrados), `rolar(480)` → `480px`, `rolar(800)` → `800px`, `desligar()` → `rolar(480)` não muda mais (`800px`).

`aj2-viewport.test.jsx`: **7 → 10 testes** (2 de JS + 1 de contrato de CSS do diálogo).

---

## 6 · REV27-06 (Polimento, higiene de histórico)

Nada a fazer — a revisão já concluiu «sem resíduo» (`contrato-api.md`/`revisao-aj1-ajuda.md` idênticos ao `6d65e55`). O commit deste card usa **`git add`/`git commit` com paths explícitos** (não leva índice alheio do checkout compartilhado).

---

## 7 · Testes — o que foi rodado de verdade (01/01/2027, árvore compartilhada, `dist` recompilado com o fix)

| Comando | Resultado |
|---|---|
| `cd app\web && npx vitest run test/aj2-viewport.test.jsx` | **10/10** (1,4 s) |
| `cd app\web && npm test` | **25 arquivos / 255 testes, 255 passed** (8,7 s) — 252 antes + 3 novos do FIX-AJ2 (hoje a suíte é 25/255; no `d6d4a3d` era 24/244) |
| `app\web`: `node scripts/build.mjs` | ok — `✓ built` + `sw.js versão ebad833b8170 · 30 arquivos no precache`; CSS gerado contém `dialog.ms-dialogo{bottom:calc(100dvh - var(--vvh,100dvh));margin-block:auto}` e a folha com `max-height:calc(var(--vvh,100dvh) - 16px)` |
| `app\e2e`: `E2E_SKIP_BUILD=1 npx playwright test tests/16-rolagem.spec.mjs` | **12 passed (3,1 min)** — 6 testes × 2 projetos: varredura **236/236** (658 controles, 0 falhas, `ultimoFocavel.dentro` 236/236), a11y `/conta`, troca de rota, Mesa, teclado virtual **20/20**, **folha «Dado» 4/4** (2 temas × 2 vp × 3 estados) |
| `app\e2e`: `E2E_SKIP_BUILD=1 npx playwright test tests/13-exclusao.spec.mjs` | **6 passed (22,3 s)** — sem regressão no fluxo do `/conta/excluir` |
| `app\e2e`: `… -g "FIX-AJ2"` com `app.css` **revertido** + `dist` recompilado | **RED** (2 falhas: `acima:false`, `bottom=0px`, diálogo 364–800 / 175–546); restaurando o CSS → **2 passed (11,3 s)** |
| Sonda temporária `zz-probe-fixaj2b.spec.mjs` (removida antes do commit) | diálogo não-folha «Criar campanha»: 1280 teclado 446 → 75–371; 360 teclado 496 → 89–408 (§1.2) |

Só estes arquivos/specs foram rodados (a árvore é compartilhada): **`16-rolagem`, `13-exclusao`, `aj2-viewport.test.jsx` e `npm test` do `web`**. `dist` (não versionado) foi recompilado; `.ib5-rolagem/rolagem.jsonl` (ignorado no git) é o deste run (`2027-01-01T04:09/04:10Z`).

---

## 8 · Limites honestos (`[NV]`)

- **Aparelho físico** (iPhone/Safari, Android/Chrome, teclado real): `[NV]` — o teclado é **emulado** pela `visualViewport` (`helpers/oclusao.mjs`), como AC-010/TO-30 manda sem aparelho. `dvh` real com barra dinâmica do navegador pode diferir de `innerHeight`: o `bottom: calc(100dvh - var(--vvh))` usa o `100dvh` (viewport de layout) como referência do UA, que é o mesmo referencial com que ele posiciona o `<dialog>` — em teoria idêntico; não medido em aparelho.
- **Zoom por pinça real (CDP `Emulation.setPageScaleFactor`)**: a guarda continua a mesma de antes (a revisão a mediu: `--vvh` 720/800 com scale 2) e o caso da **1ª chamada com zoom** está coberto por unit com `visualViewport` falsa — não repeti o CDP aqui.
- **Outros diálogos** além de «Dado» (folha, Mesa) e «Criar campanha» (não-folha, `/campanhas`): mesma regra CSS (`dialog.ms-dialogo`), não medidos individualmente — todos passam pelo mesmo `Dialogo` de `ui.jsx` (só o `folha` muda a classe; a folha ≤600 px é o caso extremo, o pior caso de altura).
- **Safari `visualViewport.offsetTop` (panning)** e **barra inferior fora da `visualViewport`**: `[NV]`, como na evidência do AJ-2.

---

## 9 · Fechamento

- `git status` — só os 6 arquivos do card (`app\web\src\styles\app.css`, `app\web\src\viewport.js`, `app\web\test\aj2-viewport.test.jsx`, `app\e2e\tests\16-rolagem.spec.mjs`, `evidencia\pos-fase-b\aj2-excluir-oclusao.md`, `evidencia\pos-fase-b\fixaj2-r27.md`); sonda temporária removida (`zz-probe-*.spec.mjs`).
- **Commit local** `fix(web): dialogo em folha respeita --vvh (teclado) + ajustes do R-AJ2` — **sem push**.
- Achados do R-AJ2: **5 de 5** (REV27-01…05); REV27-06 sem resíduo (nada a fazer).

SOURCES

`app\web\src\styles\app.css`
 -> `:123-130` comentário do fix; `:131` `dialog.ms-dialogo{ bottom; margin-block:auto }`; `:132-133` max-height `--vvh`; `:137-138` folha (`bottom`, `max-height` por `--vvh`; `88dvh` removido)
`app\web\src\viewport.js`
 -> `:19` `ultimaAltura`; `:34-45` guarda de pinça (1ª chamada usa `innerHeight`); `:47-48` ouvintes resize/scroll; `:53-60` desligar
`app\web\src\components\ui.jsx`
 -> `:251-290` `Dialogo` (`<dialog>` nativo, `showModal`, `folha`/`largo`) — não alterado
`app\web\src\styles\ds.css`
 -> `:736` `dialog.ms-dialogo{ margin:auto }` (base do UA/DS; o `bottom` vem de `app.css`) — não alterado
`app\web\src\screens\Mesa.jsx`
 -> `:158-235` `sub`/`feed` (`CartaoInstalar` dentro do feed); `:298-313` folha «Dado» (`input[name=expr]`, [Cancelar]/[Usar]); `:315-328` folha «CD»
`app\web\src\components\Compositor.jsx`
 -> `:80-90` chip que abre «Dado» (`aria-label` «Expressão: …; abrir para mudar»); `:91` botão «Rolar»
`app\web\src\screens\Publicas.jsx`
 -> `:609-624` `Dialogo` «Criar campanha» (único **sem** `folha`)
`app\web\test\aj2-viewport.test.jsx`
 -> `:33-36` `rolar()` no fake; `:82-98` pinça na 1ª chamada; `:113-131` ouvinte `scroll`; `:157-173` contrato de CSS do diálogo
`app\e2e\tests\16-rolagem.spec.mjs`
 -> `:21-28` cabeçalho da oclusão; `:191-205` `ultimoFocavel` (REV27-03); `:641-676` `medir` do teclado (REV27-04); `:710-804` teste «FIX-AJ2 · diálogo em folha…» (REV27-01)
`app\e2e\helpers\oclusao.mjs`
 -> `:10-28` `initVisualViewportFalso` / `__vvFake.definir/fechar`; `:31-33` `alturaComTeclado` (62 %)
`evidencia\pos-fase-b\aj2-excluir-oclusao.md`
 -> `:74` (diálogos: o que o AJ-2 cobria × o que era pré-existente), `:189-190` (ressalva da varredura: top layer), `:195` (244/244 + 25/255 no FIX-AJ2)
`app\docs\fase-b\revisao-aj2-oclusao.md`
 -> `:28-40` REV27-01; `:42-45` REV27-02; `:47-50` REV27-03; `:52-55` REV27-04; `:57-60` REV27-05; `:182-193` §3.7 (medições do diálogo)
