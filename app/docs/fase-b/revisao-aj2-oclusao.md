# R-AJ2 · Revisão do AJ-2 — oclusão em `/conta/excluir` (`--vvh`/teclado) + varredura de oclusão

- **Card:** R-AJ2 (`t_a55cb69a`; DESTINO `app\docs\fase-b\revisao-aj2-oclusao.md`) · **Data:** 01/01/2027 (BRT).
- **HEAD revisado:** `79fd17a` no fechamento — a árvore é compartilhada e o HEAD andou durante o card (`6d65e55` → `ee76718` → `ad42a8f` → `79fd17a`; push/SES1/PT/a11y/UI-sessões de outros cards). O **código do AJ-2 é o mesmo** do commit em todos eles: `git diff d6d4a3d..79fd17a -- app/web/src/viewport.js app/web/src/main.jsx app/web/test/aj2-viewport.test.jsx app/e2e/helpers/oclusao.mjs app/e2e/tests/13-exclusao.spec.mjs app/e2e/tests/16-rolagem.spec.mjs evidencia/pos-fase-b/aj2-excluir-oclusao.md` = **vazio**. (A a11y `ad42a8f` mexeu em `Compositor.jsx`, `Shells.jsx`, `Mesa.jsx`, `ds.css`, `Ajuda.jsx`, `Biblioteca.jsx` e testes — não nestes arquivos.)
- **Commit do AJ-2:** `d6d4a3dd` (pai `504430f`, 01/01/2027 00:17) — **+844/−2**, 8 arquivos: `app\web\src\viewport.js` (+64, novo), `app\web\src\main.jsx` (+5), `app\web\test\aj2-viewport.test.jsx` (+118, novo), `app\e2e\helpers\oclusao.mjs` (+33, novo), `app\e2e\tests\13-exclusao.spec.mjs` (+189/−2), `app\e2e\tests\16-rolagem.spec.mjs` (+135), `evidencia\pos-fase-b\aj2-excluir-oclusao.md` (+241) e **`app\docs\fase-b\contrato-api.md` (+61) de carona** pelo índice compartilhado. O `contrato-api.md` saiu em `00c3f41` e voltou (com `revisao-aj1-ajuda.md`) em `6d65e55`: `git diff 5f5a643..6d65e55 -- contrato-api.md revisao-aj1-ajuda.md` = **vazio** — sem resíduo (REV27-06).
- **Método:** cópia isolada do `6d65e55` (`git archive HEAD app` → `…\profiles\reviewer\cache\scratch\r-aj2`, `node_modules` por junção — a árvore compartilhada recebia commits de outros cards): `cd app\web && npm test` (também no `d6d4a3d` e no pai `aaf2100`), `npm run build`, e2e **13-exclusao + 17-icones-topo** juntos, e2e **16-rolagem**, e uma **sonda própria** (Playwright 1.66.1/Chromium, `zz-probe-aj2.spec.mjs`, 4 testes × 2 projetos = **8 passed (2,1 min)**, 138 linhas em `r-aj2-out\probe.jsonl`): `/conta/excluir` em 5 estados (base, teclado, «antes», fechou, resize), zoom por pinça real (CDP `Emulation.setPageScaleFactor`), folha de diálogo com teclado e **varredura própria de 32 rotas × 2 viewports × 2 temas** (128 cargas) **+ 64 medidas com teclado em 360**. Nada do produto foi alterado; `web\` do original não lido nem tocado; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito do AJ-2: **AJUSTES**

**0 Bloqueadores · 1 Atrito · 5 Polimentos.**

A **causa raiz procede** e a correção está na causa certa: `--vvh` nunca era definida (o `grep` no pai dava 3 leituras em `app.css:15,123,124` e 0 escritas; o protótipo aprovado a definia pela `visualViewport`, `ux\07-prototipo\index.html:10400-10417`), então `body{height:var(--vvh,100dvh)}` seguia a viewport de **layout** e, com o teclado aberto (Chrome Android `resizes-visual`/Safari iOS), o fim do scroller de `/conta/excluir` ficava em y 680–784, atrás do teclado (~496), sem scroll possível (`body{overflow:hidden}`, `app.css:8-9`). O AJ-2 dá o setter que faltava (`viewport.js:22-37`, `main.jsx:8,16`), sem tocar em CSS, e **medido por mim** os dois botões ficam alcançáveis e são o elemento no seu centro (`elementFromPoint`) nos 2 temas, em 360 e 1280, com teclado emulado (496/446) e com resize real (ver §3.1). A varredura de oclusão (236 medições) e as regressões (IB5 `/conta`, `16-rolagem`, `17-icones-topo`) passam (§3.4–3.6).

**O que faz o veredito ser AJUSTES** (único item que pede volta): a **mesma classe de defeito continua nos diálogos em folha** (`dialog.ms-dialogo--folha`, ex. Mesa «Dado»/«CD»), e a evidência afirma o contrário — `aj2-excluir-oclusao.md:74` («Vale para … os diálogos», citando `max-height: calc(var(--vvh) - 16px)` de `app.css:123`) e `:189` («Nenhum outro defeito do mesmo tipo foi encontrado»). Medido: com a `visualViewport` a 496 px o diálogo continua **ancorado no fundo da viewport de layout (800)** — `--vvh` encolhe o `body`, não move o `<dialog>` (top layer, `position:fixed`): no 360×800 a folha «Dado» fica em y **364–800**, ou seja **132,5 px visíveis de 437**, com o campo em 466–514 e [Cancelar]/[Usar] em 735–783 **atrás do teclado**. Não é regressão introduzida pelo AJ-2 (idêntico sem `--vvh`, §3.7) — mas é a mesma causa (layout × área visível) que o card mandava procurar, e o critério AC-010 cita exatamente «Mesa (mensagem, CD, expressão)». Correção pequena e na mesma causa (REV27-01).

**Também correto (medido):**
- `viewport.js`: `visualViewport.height` com fallback `innerHeight` (`:31`), ouvintes `visualViewport.resize/scroll` + `window.resize/orientationchange` (`:47-51`), `Math.floor` (`:32`), `try/catch` no handler (`:43`), guarda de zoom por pinça (`:30`). Testado com **visualViewport real** (CDP, zoom 2×): `--vvh` permanece 800/720 e volta ao normal (§3.2).
- `100dvh` segue como fallback (`app.css:15,123,124`), sem `100vh` em lugar nenhum; `env(safe-area-inset-bottom)` continua no scroller (`auth.css:51`), na folha (`app.css:129`) e no dock (`app.css:483`).
- A linha «Falta: …» é `position:static` (`auth.css:189`, `Conta.jsx:662`) e nunca toca os botões; quebra em 1/2/3+ linhas sem mover a reserva (§3.3).
- Nada de `position:fixed`/`sticky` cruzando os últimos 200 px do scroller em nenhum estado medido (`fixos: []`).

---

## 2 · Achados `REV27-xx`

### REV27-01 · Atrito · dono: frontend (CSS `app.css` + evidência + e2e)
**Onde:** `app\web\src\styles\app.css:123-130` (`dialog.ms-dialogo` / `.ms-dialogo--folha`), `app\web\src\styles\ds.css:736` (dialog do DS), `app\web\src\components\ui.jsx:251-290` (`Dialogo`), `evidencia\pos-fase-b\aj2-excluir-oclusao.md:74` e `:189`.
**O que:** `dialog.ms-dialogo{max-height:calc(var(--vvh,100dvh) - 16px)}` (`app.css:123-124`) passou a valer de verdade agora que `--vvh` existe — mas só **limita a altura**; o `<dialog>` modal é `position:fixed` na top layer e o UA o posiciona contra a viewport de **layout** (`ds.css:736 margin:auto`; `app.css:128` `margin:auto 0 0` na folha). Com o teclado aberto, `--vvh` = 496 mas o box continua em 0–800. **Medido (sonda, 360×800, 2 temas idênticos, folha «Dado» da Mesa):**

| Estado (360×800 «Dado») | `--vvh` | diálogo (y) | visível na tela | campo «Expressão» (y) | [Cancelar]/[Usar] (y) |
|---|---|---|---|---|---|
| teclado fechado | `800px` | 364–800 (h 437) | 436,5 | 466–514 | 735–783 |
| **teclado 496** | `496px` | **364–800 (h 437)** | **132,5** | 466–514 → **atrás** (bottom 514 > 496) | 735–783 → **atrás** |
| «antes do AJ-2» (sem `--vvh`) | *(vazio)* | 364–800 (h 437) | 132,5 | 466–514 → atrás | 735–783 → atrás |
| 1280×720, teclado 446 | `446px` | 175–546 (h 371) | 271,5 | 277–325 (ok) | 477–525 → atrás |

E o `max-height: 88dvh` de `app.css:129` (folha no celular) ignora `--vvh` e devolve 704 px quando a área visível é 496. Resultado: nos diálogos a `--vvh` **não** traz campo/ações para cima do teclado (para a folha «Dado», cujo conteúdo 437 < 480, ela nem muda nada); a alegação `:74` não se sustenta e a `:189` está incompleta. **Por que Atrito (e não Bloqueador):** é pré-existente (idêntico antes, medido), tem contorno (fechar o teclado e tocar em Usar), e o fluxo do dono (`/conta/excluir`) está corrigido e verificado.
**Correção mínima:** ancorar o diálogo na área visível, na mesma causa: em `app.css` dar `bottom: calc(100dvh - var(--vvh, 100dvh))` a `dialog.ms-dialogo` (com `inset-block:0` + `margin-block:auto` centra dentro de 0…`--vvh`); na folha (`:128-129`) trocar `max-height: 88dvh` por `calc(var(--vvh, 100dvh) - 16px)` mantendo `margin: 0 0 0` + o mesmo `bottom`; sem JS o fallback `100dvh` deixa o deslocamento em 0. Acrescentar ao `13-exclusao`/`16-rolagem` um caso de folha aberta com `__vvFake.definir(limite)` (campo e ação `bottom <= limite`), o que hoje reprovaria. Corrigir a evidência `:74` e `:189` enquanto isso.

### REV27-02 · Polimento · dono: frontend (evidência)
**Onde:** `evidencia\pos-fase-b\aj2-excluir-oclusao.md:195` e `:197`; mensagem do commit `d6d4a3d`.
**O que:** «`npm test` → 24 arquivos / 241 testes, 241 passed». Medido **no próprio `d6d4a3d`** (cópia isolada, `npm test`): **24 arquivos · 244/244 (12,63 s)**; no `6d65e55`: **24/244 (18,86 s)**; no pai `aaf2100`: **220** (o AJ-2 soma 7 em `aj2-viewport.test.jsx`; os outros +17 vieram de cards anteriores ao commit). O 241 está defasado.
**Correção mínima:** trocar por 244/244 nos dois lugares (ou «no HEAD da entrega: …») e no commit não dá para corrigir — fica a nota.

### REV27-03 · Polimento · dono: frontend (e2e `16-rolagem`)
**Onde:** `app\e2e\tests\16-rolagem.spec.mjs:190-200` (bloco de oclusão, `:172` `doFim`).
**O que:** `oclusao.ultimoFocavel.dentro` é calculado com o mesmo predicado que já filtrou `doFim` (`dentro`, `:168-172`) → **é sempre `true`**; o ramo `:199` (`controle do fim fora da área visível …`) nunca pode disparar. A intenção (pegar scroller que para antes do fim) já é coberta por `:124-136`; o resto é asserção vazia.
**Correção mínima:** ou remover `dentro`/`:199`, ou (melhor) calcular o último focável do DOM (o mais ao pé, sem o filtro `dentro`) e aí sim exigir `bottom <= area.bottom + 1`.

### REV27-04 · Polimento · dono: frontend (e2e `16-rolagem`)
**Onde:** `app\e2e\tests\16-rolagem.spec.mjs:643-650` (teste do teclado).
**O que:** o scroller é achado por `document.querySelectorAll('*')` + `.find(...)` (**primeiro do DOM** com `overflow-y:auto|scroll`, `sh>ch+1`, `ch>80`) e o «último controle» é `foco[foco.length - 1]` (**último do DOM**, não o mais ao pé). Na minha sonda em `/c/:id/mesa` (360, teclado 496) o scroller escolhido pelo mesmo heurístico foi o `feed-mesa` (ch 205) e o último do DOM era outro controle; o critério do sweep (`:161-172`, maior `bottom` dentro da área) é mais fiel.
**Correção mínima:** reutilizar o critério do sweep (maior intervalo de rolagem; controle mais ao pé por `bottom`) em vez do `find`/`length-1`, e logar o `scroller` escolhido (como já faz `:659`).

### REV27-05 · Polimento · dono: frontend (`viewport.js` + unit)
**Onde:** `app\web\src\viewport.js:30` e `:48`; `app\web\test\aj2-viewport.test.jsx:76-83`.
**O que:** (a) a guarda de pinça só vale com `ultimaAltura` já preenchida — se a **primeira** chamada chega com `scale > 1` (página aberta já com zoom, ou rotação durante a pinça) a guarda não atua e `--vvh` recebe a altura **zoomada** (ex.: 400 em vez de 800 — e aí o app encolhe ao abrir, justamente o que `:27-29` quer evitar). Reproduzível com o `visualViewport` real via CDP: com `ultimaAltura = 0` e `scale 2`, `aplicarAlturaVisivel()` gravaria 400. (b) O ouvinte `visualViewport.scroll` (`:48`) não é exercitado por nenhum teste: o fake `definir()` (`aj2-viewport.test.jsx:28-31`) só dispara `resize`.
**Correção mínima:** guardar a última altura **não zoomada** separada (ou inicializar `ultimaAltura` com `window.innerHeight` quando `scale > 1.01`) e no unit disparar também `scroll` no `EventTarget` (ou checar o par `resize`/`scroll` por `vi.spyOn`).

### REV27-06 · Polimento · dono: quem commita (higiene de histórico)
**Onde:** `d6d4a3d` (arquivo `app\docs\fase-b\contrato-api.md`, +61) → `00c3f41` → `6d65e55`.
**O que:** o commit do AJ-2 carregou um arquivo de outro card pelo índice compartilhado; dois commits extras (`00c3f41` tira, `6d65e55` reaplica `contrato-api.md` e `revisao-aj1-ajuda.md`) foram gastos para limpar. **Conferido:** `git diff 5f5a643..6d65e55 -- contrato-api.md revisao-aj1-ajuda.md` = vazio e `git diff d6d4a3d..HEAD` nos arquivos do AJ-2 = vazio → **sem resíduo** no HEAD.
**Correção mínima:** `git add -- <paths>` explícitos (ou `git commit -- <paths>`) para não levar o índice alheio.

---

## 3 · Foco — medições próprias (Chromium/Playwright 1.66.1, cópia isolada do `6d65e55`)

### 3.1 · `/conta/excluir` com teclado virtual — 360×800 e 1280×720, escuro = claro (conta gm, «Mesa E2E»)

`--vvh` lido do `style` de `<html>`; `limite` = 62 % da altura (`alturaComTeclado`, `oclusao.mjs:31-33`) = 496 (360) e 446 (1280); `«antes»` = forçar `--vvh` à altura de layout com o teclado aberto (o que `100dvh` dava).

| 360×800 (escuro = claro) | `--vvh` | `body` | main ch / sh | scrollTop máx | Falta (y, h) | [Cancelar] (y) | [Excluir minha conta] (y) | `elementFromPoint` | ≤ área visível |
|---|---|---|---|---|---|---|---|---|---|
| teclado fechado | `800px` | 800 | 744 / 2062 | 1318 | 610–668 (59, 3 l.) | 680–728 | 736–784 | botão / botão | sim (800) |
| **teclado 496** | **`496px`** | **496** | 440 / 2062 | 1622 | 306–364 (59, 3 l.) | **376–424** | **432–480** | botão / botão | **sim (496)** |
| «antes» (`--vvh` = 800 c/ teclado) | `800px` | 800 | — | — | — | 680–728 | 736–784 | — | **NÃO (> 496)** |
| teclado fechou | `800px` | 800 | 744 / 2062 | 1318 | 610–668 | 680–728 | 736–784 | botão / botão | sim (800) |
| resize real 360×496 (resizes-content) | `496px` | 496 | 440 / 2062 | 1622 | 306–364 | 376–424 | 432–480 | botão / botão | sim (496) |

| 1280×720 (escuro = claro) | `--vvh` | `body` | main ch / sh | scrollTop máx | Falta (y, h) | [Cancelar] (y) | [Excluir minha conta] (y) | `elementFromPoint` | ≤ área visível |
|---|---|---|---|---|---|---|---|---|---|
| teclado fechado | `720px` | 720 | 664 / 1770 | 1106 | 588–627 (39, 2 l.) | 639–687 | 639–687 | botão / botão | sim (720) |
| **teclado 446** | **`446px`** | **446** | 390 / 1770 | 1380 | 314–353 (39) | **365–413** | **365–413** | botão / botão | **sim (446)** |
| «antes» (`--vvh` = 720 c/ teclado) | `720px` | 720 | — | — | — | 639–687 | 639–687 | — | **NÃO (> 446)** |
| teclado fechou | `720px` | 720 | 664 / 1770 | 1106 | 588–627 | 639–687 | 639–687 | botão / botão | sim (720) |
| resize real 1280×446 | `446px` | 446 | 390 / 1770 | 1380 | 314–353 | 365–413 | 365–413 | botão / botão | sim (446) |

- `cobertoPelaFalta:false` nos 4 botões × 2 temas × 2 viewports; `fixos` (fixed/sticky cruzando os últimos 200 px) = **`[]`** em todos os estados.
- `/conta/excluir` do **jogador** (360, claro): fechado `ch 744 / sh 1542 / top 798` → [Cancelar] 680–728; teclado 496: `ch 440 / top 1102` → [Cancelar] 376–424, hit ok.
- Os `sh` diferem dos da evidência (2062/1770 × 1723/1508) porque a minha conta («Mesa E2E») tem conteúdo diferente da «Campanha Teste» deles — o critério (botões ≤ área visível, hit = o botão) é o mesmo.

### 3.2 · `--vvh` — definição, guarda de zoom, ouvintes

- **Sem `--vvh`** (pai `aaf2100`): `grep -rn -- "--vvh" app/web/src` = 3 leituras (`app.css:15,123,124`) e 0 escritas. **No HEAD:** `viewport.js:34` grava `--vvh` em `document.documentElement.style`; `main.jsx:16` chama antes do `createRoot` (`main.jsx:8` importa).
- **Zoom por pinça real** (CDP `Emulation.setPageScaleFactor`, `visualViewport` **real**, sem fake): desktop `scale 1 → vvH 720, --vvh 720px`; `scale 2 → vv.scale 2, vv.height 360, --vvh 720px, body 720` (guarda atua); de volta `720px`. Mobile: `vv.height 800 → 400` com `--vvh 800px`, body 800; volta 800. ✔
- **Resize real** (`setViewportSize` 360×496 / 1280×446): `--vvh` acompanha (496/446), `body` 496/446, botões acima e hit ok (§3.1).
- **Teclado emulado** (`oclusao.mjs:10-28`, `visualViewport` falsa com `altura` controlada; `definir(h)` dispara `resize` no fake **e** `window.resize`): `--vvh` 800 → 496 → 800 em todas as 64 medidas de 360 (§3.5); `body` idem. O fake não mexe em `innerHeight` (800) nem no `100dvh` de layout — é o comportamento de Chrome Android `resizes-visual`/Safari iOS, e é o que reproduz o defeito original («antes» acima: botões 736–784 > 496).

### 3.3 · A linha «Falta: …» em 1/2/3 linhas — `position:static`, não esconde nada

`.ms-falta` computa `position:static` em todos os estados (`auth.css:189`; `Conta.jsx:662`); `min-height:1.4em`; `role=status`. Trocando o texto (sonda, 360 e 1280, 2 temas) e rolando até o fim:

| Viewport | variante | linhas (h px) | [Cancelar] / [Excluir] (y) | interseção com a Falta |
|---|---|---|---|---|
| 360×800 | «Falta: digitar EXCLUIR.» | 1 (20) | 680–728 / 736–784 | não / não |
| 360×800 | 3 pendências | 2 (39) | 680–728 / 736–784 | não / não |
| 360×800 | 4 pendências (texto longo) | 4 (78) | 680–728 / 736–784 | não / não |
| 1280×720 | 1 / 2 / 2 pendências | 1 (20) / 2 (39) / 2 (39) | 639–687 | não / não |

A linha **quebra; os botões não se movem** (o fluxo acomoda a altura) e o `padding-bottom` do scroller (`auth.css:51`, `16px + env(safe-area-inset-bottom)`) segue reservando a safe-area.

### 3.4 · Não regrediu — corridas reais

| Suíte | Onde | Resultado |
|---|---|---|
| `cd app\web && npm test` | cópia isolada `d6d4a3d` | **24 arquivos · 244/244** (12,63 s) — a evidência diz 241 (REV27-02) |
| `cd app\web && npm test` | cópia isolada `6d65e55` | **24 arquivos · 244/244** (18,86 s) |
| `cd app\web && npm test` | cópia isolada `aaf2100` (pai) | 220 passed |
| `npm run build` | cópia isolada | ok — `sw.js` `fad273eb8c76` · **30 arquivos** no precache (`✓ built in 411ms`) |
| e2e `13-exclusao` + `17-icones-topo` | cópia isolada, 2 projetos | **16 passed (45,0 s)** — 13-exclusao 6/6 (inclui o teste AJ-2 ×2 projetos), 17-icones-topo 10/10 |
| e2e `16-rolagem` | cópia isolada, 2 projetos | **passed** (10/10; `.last-run.json` `{"status":"passed","failedTests":[]}`, **10 passed (7,1 min)**) — varredura **236/236 OK**, 0 falhas de oclusão, **650** controles verificados (o nº varia com o seed; a evidência tem 658) |
| sonda própria `zz-probe-aj2` | cópia isolada | **8 passed (2,1 min)**, 138 linhas |

- **IB5 `/conta`** (do jsonl do meu `16-rolagem`): 1280 → `sh 1019 / ch 664 / scrollTop 355`; 360 → `1003 / 744 / 259`; último focável «Minhas campanhas» visível; a11y 4 linhas (skip-link → `main#conteudo` tabindex `-1`, Tab até o rodapé, `top 349`). Bate com `ib5-scroll-conta.md:66-69`.
- **`17-icones-topo` 10/10** (meu run): cabeçalho 1280×56 e 360×56, *overflow* 0; alvos **44×44** — 1280: «Voltar para Campanhas» x16, tema x1116, Ajuda x1168, ⚙ x1220; 360: x8, x204, x256, x308; gaps 8,8; glifos 16/19/20; tema alterna/grava em `/conta` e `/campanhas` (1 botão 44×44, sem `?`/⚙); «< Mesa» e `aria-current` ok.
- **Splash:** `#splash` intacto (`ds.css:1083-1093`, `position:fixed; inset:0`); `dismissSplash` precisou de 0 timeouts; o `--vvh` no `body` não toca o splash (fora do fluxo).

### 3.5 · Varredura de oclusão — a minha (32 rotas × 4 = 128 cargas; + 64 com teclado em 360)

Critério: rolar o scroller até o fim; os **3 controles mais ao pé** inteiramente dentro da área (scroller ∩ main ∩ viewport) precisam ser o elemento no seu centro (`elementFromPoint` = ele/desc/ancestral); último focável dentro da área. Colunas: `OK · nº de controles verificados`; `tec OK` = com `visualViewport` a 496 (mobile) nenhum controle verificado ficou abaixo do teclado.

| ator | rota | 360 escuro | 360 claro | 1280 escuro | 1280 claro |
|---|---|---|---|---|---|
| anon | `/` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| anon | `/entrar` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| anon | `/criar-conta` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| anon | `/licenca` | OK · 1 · tec OK | OK · 1 · tec OK | OK · 1 | OK · 1 |
| anon | `/privacidade` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| anon | `/rota-que-nao-existe` | OK · 1 · tec OK | OK · 1 · tec OK | OK · 1 | OK · 1 |
| gm | `/conta` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/conta/excluir` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/trocar-senha` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/campanhas` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/c/:id/mesa` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/c/:id/ficha` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/c/:id/ficha/:fid` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/c/:id/combate` | OK · 2 · tec OK | OK · 2 · tec OK | OK · 2 | OK · 2 |
| gm | `/c/:id/caderno` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/c/:id/caderno/notas/nova` | OK · 3 (1¹) · tec OK | OK · 3 (1¹) · tec OK | OK · 3 (1¹) | OK · 3 (1¹) |
| gm | `/c/:id/biblioteca` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/c/:id/biblioteca/minha/novo` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/c/:id/campanha` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/c/:id/campanha/convites` | OK · 3 (1¹) · tec OK | OK · 3 (1¹) · tec OK | OK · 3 (1¹) | OK · 3 (1¹) |
| gm | `/c/:id/campanha/ajustes` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| gm | `/c/:id/ajuda` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| player | `/conta` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| player | `/campanhas` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| player | `/c/:id/mesa` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| player | `/c/:id/ficha/:fid` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| player | `/c/:id/combate` | OK · 1 · tec OK | OK · 1 · tec OK | OK · 1 | OK · 1 |
| player | `/c/:id/caderno` | OK · 2 · tec OK | OK · 2 · tec OK | OK · 2 | OK · 2 |
| player | `/c/:id/biblioteca` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| player | `/c/:id/campanha` | OK · 2 · tec OK | OK · 2 · tec OK | OK · 2 | OK · 2 |
| player | `/c/:id/ajuda` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |
| player | `/conta/excluir` | OK · 3 · tec OK | OK · 3 · tec OK | OK · 3 | OK · 3 |

- **Base: 348 controles verificados, 0 oclusão real.** 8 checagens apontaram o `<select>` dentro de `<details class="form-avancado">` **fechado** em `/c/:id/caderno/notas/nova` (Caderno.jsx:238-242) e `/c/:id/campanha/convites` (Campanha.jsx:600-608) — artefato do *meu* critério (não filtrei `checkVisibility`; o do `16-rolagem:70` filtra): o retângulo existe, o elemento não é pintado. Marcados `¹` na tabela.
- **Com teclado (mobile, 64 linhas): 154 controles, 0 abaixo do teclado**, `--vvh` 496 e `body` 496 em 64/64. 12 checagens caíram sob o sticky do topo (`.ficha-resumo`, `app.css:397`; `.app-subabas`, `app.css:72`) ou nos mesmos `<details>` — o critério documentado (`16-rolagem:21-24`, `:155-157`) exclui o sticky do topo (alcançável rolando de volta).
- **Nenhuma rota com o defeito do AJ-2** além de `/conta/excluir` (como a evidência concluiu); a única manifestação da mesma classe que achei está em **overlay** (REV27-01).
- A varredura do AJ-2 (re-executada por mim, `16-rolagem`): **236 linhas, 236 OK, 0 falha de oclusão, 0 `ultimoFocavel` fora**; `/c/:id/mesa` 1280 `615/615` e 360 `681/681`, `/conta/excluir` gm 1280 `3789/664 → 3125`, 360 `4471/744 → 3727`; player `/conta/excluir` `1347/664 → 683` e `1542/744 → 798`. A tabela de 59 linhas × 4 da evidência (`:125-187`) confere na aritmética (59×4=236; a soma das células = **658** ✓) e nas rotas que reconferi.

### 3.6 · Testes (unit/e2e) — o que eles provam

- **`app\web\test\aj2-viewport.test.jsx`** (7 testes): prova o contrato JS (`--vvh` segue 500↔800; `innerHeight` sem `visualViewport`; zoom por pinça mantém; `sincronizarAlturaVisivel()` aplica, reage a `resize` e desliga; `main.jsx` liga antes do `createRoot`) e o contrato de CSS (`body{height:var(--vvh,100dvh);overflow:hidden}`, `.ms-falta` não fixed/sticky, `.ms-auth__principal` com `overflow-y:auto` + `env(safe-area-inset-bottom)`). Não é tautológico; ressalvas em REV27-05.
- **`13-exclusao` «AJ-2»** (`:102-260`): 360 e 1280 × 2 temas — `--vvh` = altura visível, `.ms-falta` `static` e em 1/2/3 linhas (`:166-197`), botões visíveis/clicáveis sem teclado e com teclado (`:201-209`), Tab até o destrutivo com `:focus-visible` + outline `solid 2px` acima do teclado (`:213-241`), teclado fecha e volta (`:243-248`), **clique/toque real** em [Cancelar] → `/conta` (`:250-255`). Cria a própria conta + «Campanha Teste» + convite aceito (`:9-27`) — reproduz o cenário do print. Roda 1× por projeto (2 temas dentro) → 6 testes no arquivo, **6/6**. Ressalva: `:152` assume `innerHeight == vp.height` (verdade no Chromium headless; num navegador com UI não) e `:196-197` dependem da quebra por fonte do sistema (`--fonte-ui: system-ui, -apple-system, "Segoe UI", Roboto…`, `ds.css:63`) — as folgas (≥3/≥2 linhas na longa; ≤1 na curta) são largas e passaram nos 2 temas × 2 projetos.
- **`16-rolagem`**: o bloco de oclusão (`:159-205`) roda em toda a varredura (236 medições) e o teste do teclado (`:629-690`) faz 5 rotas × 2 vp × 2 temas = 20 medições com `--vvh`/`body`/último controle acima do teclado. Ressalvas em REV27-03/04.
- **`oclusao.mjs`**: fake instalado antes do app (`:23-25`), `definir/fechar` (`:26-29`), `alturaComTeclado` 62 % (`:31-33`) — limpo; o `try/catch` do `defineProperty` engole falha de instalação, mas os testes falhariam em `--vvh != limite` se não aplicasse.

### 3.7 · Diálogo em folha com teclado — o defeito da mesma classe que sobrou (REV27-01)

Sonda na Mesa (`/c/:id/mesa`, gm), abrindo a folha «Dado» (`button[aria-label^="Expressão"]` → `Mesa.jsx:295-311`), 2 temas idênticos:

| Estado | `--vvh` | diálogo (y) | visível na tela | campo (y) | [Cancelar]/[Usar] (y) |
|---|---|---|---|---|---|
| 360×800 teclado fechado | `800px` | 364–800 (h 437) | 436,5 | 466–514 ✔ | 735–783 ✔ |
| 360×800 **teclado 496** | `496px` | **364–800 (h 437)** | **132,5** | 466–514 **✘ atrás** | 735–783 **✘ atrás** |
| 360×800 «antes» (sem `--vvh`, teclado 496) | *(vazio)* | 364–800 (h 437) | 132,5 | 466–514 ✘ | 735–783 ✘ |
| 1280×720 teclado 446 | `446px` | 175–546 (h 371) | 271,5 | 277–325 ✔ | 477–525 ✘ atrás |

O `<dialog>` é `position:fixed` na top layer: o UA o posiciona contra a viewport de **layout** (800/720), não contra `--vvh`; o `max-height` com `--vvh` (`app.css:123-124`) limita a caixa mas não a sobe. Antes e depois do AJ-2 o resultado é o mesmo na folha «Dado» (437 px < 480) → **pré-existente**, não regressão; mas a evidência (`:74`, `:189`) diz que os diálogos estão cobertos.

---

## 4 · HEAD, números e o que não verifiquei

- **HEAD no fechamento:** `79fd17a` (início do card: `6d65e55`; o HEAD andou por outros cards — `ee76718`, `ad42a8f`, `79fd17a`; esta revisão é o commit local por cima). **AJ-2:** `d6d4a3d` (pai `504430f`); `git diff d6d4a3d..79fd17a` nos 7 arquivos do AJ-2 = **vazio**; `git diff 5f5a643..6d65e55 -- contrato-api.md revisao-aj1-ajuda.md` = vazio.
- **Números:** web **24/244** (no `d6d4a3d` e no `6d65e55`; pai 220); build ok (`sw.js` `fad273eb8c76` · 30 precache); e2e **13 6/6**, **17 10/10**, **16 10/10 (passed)**, sonda **8/8**; varredura AJ-2 **236/236** (650 controles, 0 falhas); minha varredura **32 rotas × 4 = 128 cargas**, 348 controles base, 0 oclusão real; teclado **64/64** `--vvh 496`, 154 controles, 0 abaixo; `/conta/excluir` 360/1280 × 2 temas × 5 estados; zoom 2× 2 viewports; folha «Dado» 2 viewports × 2 temas.
- **Não verifiquei:** aparelho físico (iPhone/Safari, Android/Chrome, teclado real, momentum) — `[NV]`, como a evidência; o *panning* do iOS (`visualViewport.offsetTop > 0`); Firefox/WebKit; e2e 03/07/11/12/20 (só 13, 16 e 17); as 27 rotas fora da minha varredura própria — cobertas apenas pelo `16-rolagem` re-executado (236 linhas) e não por sonda independente; o «RED» por checkout do pai rodando a suíte (emulei forçando `--vvh` à altura de layout com o teclado aberto → botões 736–784/639–687, oclusos); os openings dos `<details>` fechados (as 2 rotas dos artefatos).
- **Commit desta revisão:** `docs(review): revisao do AJ-2 (oclusao /conta/excluir)` — **local, sem push**.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\aj2-excluir-oclusao.md
 -> :38-50 causa (teclado/visualViewport); :56-59 causa raiz por arquivo; :63-77 correção; :74 alegação dos diálogos (REV27-01); :81-98 prova /conta/excluir; :100-110 teclado 5 rotas; :112-187 varredura 59 linhas; :125 658; :189 «nenhum outro defeito» (REV27-01); :193-204 testes; :195/:197 241 (REV27-02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\viewport.js
 -> :19-37 aplicarAlturaVisivel (:30 guarda de pinça — REV27-05; :31 fallback innerHeight; :34 setProperty); :41-61 sincronizar (:47-48 vv resize/scroll; :50-51 window resize/orientationchange); :64 _esquecerAlturaVisivel
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\main.jsx
 -> :8 import; :16 sincronizarAlturaVisivel() antes do createRoot
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\app.css
 -> :7-15 html/body (body{overflow:hidden}, :15 height:var(--vvh,100dvh)); :72 .app-subabas sticky; :123-124 .ms-dialogo max-height --vvh; :128-130 folha (88dvh — REV27-01); :397 .ficha-resumo sticky; :478 .mesa-novas sticky bottom; :483 dock (safe-area); :497 .ms-aviso-versao fixed bottom
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\auth.css
 -> :51 .ms-auth__principal (scroller, safe-area); :189 .ms-falta (static)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\ds.css
 -> :63 fontes do sistema; :736 dialog.ms-dialogo; :1083-1093 splash
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\ui.jsx
 -> :251-290 Dialogo (dialog nativo, folha/largo)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Conta.jsx
 -> :662 .ms-falta; :663-666 ações (Cancelar / Excluir minha conta)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Mesa.jsx
 -> :295-331 folhas «Dado» e «CD» (input + Cancelar/Usar)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Caderno.jsx
 -> :238-242 <details> fechado com o select «Sem sessão» (artefato da sonda)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Campanha.jsx
 -> :600-608 <details> fechado com o select de dias (artefato da sonda)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\aj2-viewport.test.jsx
 -> :22-45 fake/limpeza; :46-90 contrato JS (:76-83 zoom — REV27-05); :92-118 contrato CSS
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\helpers\oclusao.mjs
 -> :10-28 initVisualViewportFalso; :26-29 definir/fechar; :31-33 alturaComTeclado
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\13-exclusao.spec.mjs
 -> :9-27 contaComCampanhaTeste; :102-260 teste AJ-2 (:152 vvh; :166-197 Falta 1/2/3 linhas; :201-209 teclado; :213-241 Tab; :243-248 fecha; :250-255 clique real)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\16-rolagem.spec.mjs
 -> :21-28 critério de oclusão; :59-207 medirNoNavegador (:70 checkVisibility; :151-205 bloco de oclusão; :172 doFim; :190-200 ultimoFocavel — REV27-03); :629-690 teste do teclado (:643-650 heurísticas — REV27-04)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html
 -> :10400-10417 ajustarViewport (--vvh pela visualViewport, referência aprovada)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md
 -> :120 AC-010 (teclado emulado; Mesa CD/expressão); :616 AC-336 (--vvh/100dvh); :620 AC-340/TO-30 ([NV])
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\ib5-scroll-conta.md
 -> :66-69 /conta 1019/664→355 e 1003/744→259 (não regrediu)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj2\
 -> cópia isolada do 6d65e55 (npm test, build, e2e 13/16/17, sonda zz-probe-aj2.spec.mjs)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj2-out\probe.jsonl
 -> sonda: 4 excluir, 2 zoom, 4 dialogo-dado, 128 sweep (32 rotas × 4) — tabelas §3.1/3.5/3.7
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj2-out\probe-run.log
 -> saída do Playwright da sonda: 8 passed (2,1 min), EXIT=0
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r-aj2\app\e2e\.ib5-rolagem\rolagem.jsonl
 -> varredura do 16-rolagem re-executada: 236 ok / 0 falha de oclusão / 650 controles; 4 linhas a11y (top 349)
```
