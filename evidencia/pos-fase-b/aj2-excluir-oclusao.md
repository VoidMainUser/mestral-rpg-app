# AJ-2 · `/conta/excluir` no celular — botões do fim atrás da linha «Falta: …» (oclusão) + varredura de oclusão

- **Card:** `t_974dea99` (AJ-2) · **Data:** 01/01/2027 (fuso BRT) · **Base:** `aaf2100` (`origin/main`, produção **v14**) · **Commit:** ver `git log -1` (local, sem push)
- **Relato do dono (celular, produção v14, print sem anexo no board):** em `/conta/excluir` dá para rolar até «Digite EXCLUIR», mas os dois botões abaixo não são alcançáveis; no print aparece embaixo uma barra amarela «Falta: confirmar com o Google · digitar EXCLUIR · escolher quem passa a ser mestre em «Campanha Teste».» com borda superior.
- **Arquivos tocados:** `app\web\src\viewport.js` (novo), `app\web\src\main.jsx`, `app\web\test\aj2-viewport.test.jsx` (novo), `app\e2e\helpers\oclusao.mjs` (novo), `app\e2e\tests\16-rolagem.spec.mjs`, `app\e2e\tests\13-exclusao.spec.mjs`, `evidencia\pos-fase-b\aj2-excluir-oclusao.md` (este).
- **Fora do escopo (não tocado):** `app\server\`, `ux\`, `web\` do original (somente leitura), `dist` (build não versionado), `app\web\src\styles\*.css` (**nenhuma regra de CSS foi mudada** — ver §2).

## 1 · Reprodução (antes da correção, HEAD `aaf2100`)

**Como:** Chromium real via Playwright (`app\e2e`: servidor efêmero + DB temporário, `NODE_ENV=e2e`), viewports **360×800** (mobile/touch) e **1280×720**, temas **escuro** e **claro**, conta com «Campanha Teste» (GM + 1 jogador → «Falta: …» com 3 pendências). Sondas temporárias (removidas antes do commit) + o teste que ficou no repo.

### 1.1 · Não existe barra fixa nem sticky em `/conta/excluir`

| Medição (360×800, escuro) | Valor |
|---|---|
| `getComputedStyle('.ms-falta').position` | **`static`** (`bottom:auto`, `zIndex:auto`, `border-top:0px`) |
| Regra CSS que casa com `.ms-falta` | **uma só**: `.ms-falta{min-height:1.4em;font-size:var(--t-sm);color:var(--cor-aviso);font-weight:var(--peso-medio);overflow-wrap:anywhere;margin:0}` (`app\web\src\styles\auth.css:189`) |
| Elementos `position:fixed|sticky` cruzando os últimos 200 px da viewport | **nenhum** (`[]`) |
| `main#conteudo` (`.ms-auth__principal`, o scroller do shell) | `overflow-y:auto`, `scrollHeight 1723` / `clientHeight 744` → `scrollTop` máx. **979** |
| Depois de rolar até o fim: `.ms-falta` | 629–668 (2 linhas = 39 px; 3 linhas = 58,5 px) |
| Depois de rolar até o fim: **[Cancelar]** / **[Excluir minha conta]** | 680–728 e 736–784 — os dois dentro de 0–800 |
| `document.elementFromPoint(cx, cy)` no centro de cada botão | `a.ms-btn` «Cancelar» / `button.ms-btn` «Excluir minha conta» → **ele mesmo** (`hitOk:true`) |
| `document.elementFromPoint` no centro do `.ms-falta` | `.ms-falta` (o texto não cobre nada) |

**Tabela 1 — antes, sem teclado (sonda do cenário do print: conta só-Google + «Campanha Teste», 3 linhas no 360):**

| Viewport | Tema | scroller sh / ch | `scrollTop` máx. | `.ms-falta` (y) | [Cancelar] (y) | [Excluir minha conta] (y) | `elementFromPoint` | Resultado |
|---|---|---|---|---|---|---|---|---|
| 360×800 | escuro | 1756 / 744 | 1012 | 609–668 (3 linhas, 58,5 px) | 680–728 | 736–784 | os dois botões | **alcançáveis** |
| 360×800 | claro | 1756 / 744 | 1012 | 609–668 | 680–728 | 736–784 | os dois botões | **alcançáveis** |
| 1280×720 | escuro | 1502 / 664 | 838 | 588–627 (2 linhas, 39 px) | 639–687 | 639–687 | os dois botões | **alcançáveis** |
| 1280×720 | claro | 1502 / 664 | 838 | 588–627 | 639–687 | 639–687 | os dois botões | **alcançáveis** |

**Tabela 2 — varredura de geometria antes (só layout, sem teclado):** 55 combinações `largura × altura × (mobile|desktop)` — 320/330/344/360/390/414/480/640/720/768/800/820/900/1280 de largura e 300…1180 de altura, incluindo paisagem 800×360 e 720×400 — **55/55 OK** (botões inteiros e `elementFromPoint` ok). *Não* há oclusão por layout em nenhuma largura/altura.

**Conclusão de 1.1:** o DOM não tem barra fixa; no Chromium (emulação) o fim de `/conta/excluir` é alcançável. O que o dono viu como «barra fixa amarela com borda superior» é a **última linha do scroller** (`<p class="ms-falta" role="status">`) encostada no topo da **área que engoliu o rodapé** — o teclado virtual (§1.2). O `role=status` + a cor de aviso dão o aspecto de barra; a «borda superior» é a borda de cima do teclado/barra do navegador.

### 1.2 · A oclusão real: o app não acompanha a área visível quando o teclado abre

O relato descreve o passo exato em que o teclado está aberto: «dá para rolar até o **campo** «Digite EXCLUIR» e os botões abaixo não são alcançáveis» — quem digita EXCLUIR tem o teclado aberto. Em Chrome Android (padrão `interactive-widget=resizes-visual`) e Safari iOS a **viewport de layout não encolhe** quando o teclado abre: `100dvh` continua 800 px; só a `visualViewport` cai (~500 px).

**Reprodução no emulador (AC-010/TO-30 manda emular o teclado pela `visualViewport` quando não há aparelho):** `window.visualViewport` falsa com altura controlável (`app\e2e\helpers\oclusao.mjs`), viewport 360×800, rota `/conta/excluir`, rolar até o fim (`scrollTop = scrollHeight`):

| Estado | `--vvh` (style) | `body` altura | scroller `clientHeight` | `scrollTop` máx. | `.ms-falta` (y) | [Cancelar] (y) | [Excluir minha conta] (y) | Botões acima da área visível? |
|---|---|---|---|---|---|---|---|---|
| Teclado fechado (800) | *(vazio)* | 800 | 744 | 1012 | 609–668 | 680–728 | 736–784 | sim (≤ 800) |
| **Teclado aberto (500)** | ***(vazio)*** | **800** | **744** | **1012 (máx.)** | 609–668 | **680–728** | **736–784** | **NÃO — os dois > 500, atrás do teclado** |
| Teclado fechou (800) | *(vazio)* | 800 | 744 | 1012 | 609–668 | 680–728 | 736–784 | sim |

Com o teclado aberto o `<main>` já está no `scrollTop` máximo e o conteúdo termina em y=800 — **atrás do teclado**; `body{overflow:hidden}` (`app.css:9`) impede qualquer scroll da página. Nenhum scroll/swipe leva os botões para cima de y=500: eles ficam **inalcançáveis**, e a última linha que aparece antes da borda do teclado é justamente a «Falta: …» (por isso o dono a leu como barra fixa que «cobre o resto»).

## 2 · Causa raiz (`arquivo:linha` no HEAD `aaf2100`)

| # | Onde | O que está lá | Efeito |
|---|---|---|---|
| 1 | `app\web\src\styles\app.css:15` | `body{ height: var(--vvh, 100dvh); }` — o `--vvh` **nunca é definido** (`grep -rn "\-\-vvh" app\web\src` no HEAD = 3 leituras em `app.css:15,123,124` e 0 escritas) → na prática é sempre `100dvh` | O app se dimensiona pela viewport de **layout**; `100dvh` não encolhe com o teclado (Chrome Android `resizes-visual`, Safari iOS) |
| 2 | `app\web\src\styles\app.css:8-9` + `app\web\src\styles\auth.css:37,51` | `body{overflow:hidden}`, `.ms-auth{height:100%}`, `.ms-auth__principal{overflow-y:auto; flex:1 1 0}` | O único scroller é o `<main>`; com o `body` preso a 100dvh, o fim do conteúdo (os botões) mora na faixa que o teclado cobre e o `scrollTop` não passa do máximo |
| 3 | `app\web\src\main.jsx` (boot) | não havia ninguém ouvindo `visualViewport` | O elo que faltava: o **protótipo aprovado** define `--vvh` (`ux\07-prototipo\index.html:10400-10417` — «teclado virtual (visualViewport): o app encolhe, o compositor sobe»); a Fase B trouxe o `var(--vvh)` no CSS e não trouxe o setter — a revisão do IB5 registrou: «`--vvh` não é definido em lugar nenhum (…) Barra dinâmica/teclado virtual: NV» (`app\docs\fase-b\revisao-ib5-rolagem.md:110`) |
| 4 | `app\web\src\screens\Conta.jsx:662` + `app\web\src\styles\auth.css:189` | `<p className="ms-falta" role="status">` está no fluxo (`position:static`) | Não é a causa (não há barra): é a **última linha visível** quando o rodapé fica atrás do teclado. Nada a esconder/esticar |

**Não é** (`grep`/medição): `position:fixed`/`sticky` no rodapé (não existe no DOM), `overflow` cortando os botões (o `<form>` e os botões não têm `overflow`), `padding-bottom` menor que uma barra (a barra não existe; o `padding-bottom` do scroller é `16px + env(safe-area-inset-bottom)`), `env(safe-area-inset-bottom)` errado (só **soma**), `z-index` (nenhum elemento fixo cruza o rodapé).

## 3 · Correção (na causa, um só mecanismo para todas as telas)

`app\web\src\viewport.js` (novo) — `sincronizarAlturaVisivel()`:

- lê `window.visualViewport.height` (fallback `window.innerHeight`) e grava `--vvh: <px>` em `document.documentElement.style`;
- ouvintes: `visualViewport.resize`, `visualViewport.scroll`, `window.resize`, `window.orientationchange`;
- zoom por pinça (`visualViewport.scale > 1.01`) **não** encolhe o app (mantém a última altura com `scale 1`);
- `Math.floor` para nunca passar da área visível; nunca derruba o app (`try/catch`).

`app\web\src\main.jsx` — chama `sincronizarAlturaVisivel()` no boot (antes do `createRoot`).

**Por que isto resolve e na causa:** `body{height:var(--vvh)}` já era o contrato do layout; com o teclado aberto o `--vvh` passa a ser a área visível (~500 px), o `#app`/shell/`<main>` encolhem junto e o scroller **rola até o fim acima do teclado** — os botões voltam a caber na área visível. Vale para **todos os shells** (`AuthShell`, `PublicShell`, `CampaignShell` — o compositor da Mesa sobe junto, como o `ux\03:785` manda), ou seja, para todo conteúdo **no fluxo** do `<main>`. **O que o AJ-2 NÃO cobria (corrigido depois no FIX-AJ2/REV27-01 — `evidencia\pos-fase-b\fixaj2-r27.md`):** os **diálogos** (`<dialog class="ms-dialogo">`) são `position:fixed` na top layer e o navegador os posiciona contra a viewport de **layout** (`100dvh`) — o `max-height: calc(var(--vvh, 100dvh) - 16px)` de `app.css:123`, citado aqui como se bastasse, só **limitava a altura** e não subia a caixa: com o teclado aberto o campo e as ações da folha «Dado» continuavam atrás dele (**pré-existente**, igual antes do AJ-2 — medido na revisão R-AJ2 §3.7). O FIX-AJ2 acrescentou `bottom: calc(100dvh - var(--vvh, 100dvh))` + `margin-block:auto` em `dialog.ms-dialogo` e trocou o `88dvh` da folha por `calc(var(--vvh, 100dvh) - 16px)` (`app.css:123-139`), com teste e2e próprio (`16-rolagem.spec.mjs` «FIX-AJ2 · diálogo em folha…»).
**Não é gambiarra:** sem patch por tela, sem `position:fixed` novo, sem esconder a linha «Falta: …», sem encurtar conteúdo, sem `overflow:hidden` novo, **nenhuma regra de CSS alterada**; `100dvh` continua como fallback (sem JS / sem `visualViewport`).

**Prova de que o teste pega o defeito (RED → GREEN):** com a chamada comentada em `main.jsx` e o `dist` recompilado, o teste novo falha em: `escuro: --vvh deve ser a altura visível — Expected "800px", Received ""`; com a chamada ativa, passa (§5).

## 4 · Prova (depois da correção)

### 4.1 · `/conta/excluir` — 360×800 e 1280×720, 2 temas (`13-exclusao.spec.mjs` «AJ-2: …»)

| Cenário | vp | tema | `--vvh` | `body` | scroller ch / sh | `scrollTop` | `.ms-falta` (y) | [Cancelar] (y) | [Excluir minha conta] (y) | `elementFromPoint` | acima da área visível |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Teclado fechado | 360×800 | escuro | `800px` | 800 | 744 / 1723 | 979 | 629–668 (2 linhas) | 680–728 | 736–784 | os dois | 800 ✔ |
| Teclado aberto (496) | 360×800 | escuro | **`496px`** | **496** | 440 / 1723 | 1283 | 325–364 | 376–424 | 432–480 | os dois | 496 ✔ |
| Teclado fechou | 360×800 | escuro | `800px` | 800 | 744 / 1702 | 958 | 650–668 | 680–728 | 736–784 | os dois | 800 ✔ |
| Teclado fechado | 360×800 | claro | `800px` | 800 | 744 / 1723 | 979 | 629–668 | 680–728 | 736–784 | os dois | 800 ✔ |
| Teclado aberto (496) | 360×800 | claro | `496px` | 496 | 440 / 1723 | 1283 | 325–364 | 376–424 | 432–480 | os dois | 496 ✔ |
| Teclado fechado | 1280×720 | escuro | `720px` | 720 | 664 / 1508 | 844 | 588–627 | 639–687 | 639–687 (lado a lado) | os dois | 720 ✔ |
| Teclado aberto (446) | 1280×720 | escuro | **`446px`** | **446** | 390 / 1508 | 1118 | 314–353 | 365–413 | 365–413 | os dois | 446 ✔ |
| Teclado fechado | 1280×720 | claro | `720px` | 720 | 664 / 1508 | 844 | 588–627 | 639–687 | 639–687 | os dois | 720 ✔ |
| Teclado aberto (446) | 1280×720 | claro | `446px` | 446 | 390 / 1508 | 1118 | 314–353 | 365–413 | 365–413 | os dois | 446 ✔ |

- **A linha «Falta: …» em 1, 2 e 3 linhas** (teste `13-exclusao`, passo 1b): as três variantes de texto quebram como esperado (1 linha no curto; 3 linhas no longo a 360 e 2 a 1280) e em todas os dois botões continuam inteiros, dentro da área visível, sem interseção com a linha «Falta: …» e com `elementFromPoint` = eles mesmos (2 temas × 2 viewports). *A linha quebra; a reserva de espaço nunca.*
- **Teclado (Tab):** com o teclado emulado aberto, preenchendo senha + EXCLUIR + o select do novo mestre (o destrutivo só é focável quando habilitado), o Tab alcança **[Excluir minha conta]** com `:focus-visible` = verdadeiro e outline `solid 2px`, em 432–480 ≤ 496 (360) e 365–413 ≤ 446 (1280), 2 temas.
- **Clique real no centro** de [Cancelar] (`touchscreen.tap` em 360 / `mouse.click` em 1280) → `/conta` (o alvo recebe o toque).
- `.ms-falta` continua `position:static` e sem interseção com os botões (`cobertoPelaFalta:false`).

### 4.2 · Teclado virtual nas outras telas de formulário (`16-rolagem` «AJ-2 · teclado virtual…»)

5 rotas × 2 viewports × 2 temas = **20 medições, 20 OK** (com o teclado emulado em 62 % da altura: 496 px em 360×800 e 446 px em 1280×720; o `--vvh` acompanha, o `body` encolhe, o último controle fica acima do teclado e o `elementFromPoint` é ele mesmo; ao fechar, `--vvh` volta a 800/720):

| Rota (360, escuro) | `--vvh` base → teclado → fechou | último controle (base) | último controle (teclado) | acima? |
|---|---|---|---|---|
| `/entrar` | 800 → 496 → 800 | «Licença e créditos» 607–651 | 436–480 | ✔ |
| `/conta/excluir` | 800 → 496 → 800 | «Cancelar» 680–728 | 376–424 | ✔ |
| `/trocar-senha` | 800 → 496 → 800 | «Licença e créditos» 597–641 | 436–480 | ✔ |
| `/c/:id/campanha/ajustes` | 800 → 496 → 800 | «Ajuda → Este dispositivo» 673–717 | 369–413 | ✔ |
| `/c/:id/mesa` (compositor) | 800 → 496 → 800 | «Rolagem privada: desligada» 681–725 | 377–421 | ✔ |

## 5 · Varredura de oclusão (todas as telas) — complemento do IB5

**Helper** (`16-rolagem.spec.mjs`, dentro de `medirNoNavegador`, vale para a varredura inteira): depois de rolar o scroller até o fim, os **3 controles mais ao pé** da área visível (`a[href]`, `button`, `input`, `select`, `textarea`, `summary`, `[tabindex]` visíveis, habilitados e não `-1`; intersecção `scroller ∩ main ∩ viewport`) precisam ser o elemento no seu centro:

```
document.elementFromPoint(cx, cy) === el || el.contains(hit) || hit.contains(el)
```

e o controle mais ao pé (`oclusao.ultimoFocavel`) precisa estar dentro da área visível. Registrado por linha do jsonl em `oclusao: { verificados, falhas[], ultimoFocavel }` (`.ib5-rolagem\rolagem.jsonl`, ignorado no git).
**Nota de método:** controles no **meio** que passam por baixo de barra sticky do **topo** (sub-abas de Campanha, resumo da Ficha) não reprovam — são alcançáveis rolando de volta; o critério é o **fim do scroll**. O «último focável via Tab» de verdade (loop de Tab com foco visível) fica no teste de a11y do `/conta` (IB5) e no teste novo do `/conta/excluir` (§4.1).

**Corrida isolada:** `E2E_SKIP_BUILD=1 npx playwright test tests/16-rolagem.spec.mjs` → **10/10 (5,9 min, exit 0)**; `run` desktop `2027-01-01T02:52:25Z` e mobile `2027-01-01T02:55:22Z`.

**Tabela 3 — `rota × ator × viewport × tema → OK · nº de controles verificados com elementFromPoint`: 59 linhas × 4 = 236 medições · 236 OK · 0 FALHA · 658 controles verificados · 0 `ultimoFocavel` fora da área visível.**

| # | ator | rota | 360 escuro | 360 claro | 1280 escuro | 1280 claro |
|---|---|---|---|---|---|---|
| 1 | anon | / | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 2 | anon | /entrar | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 3 | anon | /criar-conta | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 4 | anon | /criar-conta/enviado | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 5 | anon | /esqueci-senha | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 6 | anon | /esqueci-senha/enviado | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 7 | anon | /confirmar-email | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 8 | anon | /redefinir-senha | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 9 | anon | /licenca | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 10 | anon | /privacidade | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 11 | anon | /termos | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 12 | anon | /documentos | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 13 | anon | /convite/:token | OK · 2 | OK · 2 | OK · 2 | OK · 2 |
| 14 | anon | /convite/:token/aceitar | OK · 2 | OK · 2 | OK · 2 | OK · 2 |
| 15 | anon | /conta/excluida | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 16 | anon | 404 | OK · 1 | OK · 1 | OK · 1 | OK · 1 |
| 17 | gm | /conta | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 18 | gm | /conta/definir-senha | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 19 | gm | /conta/excluir | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 20 | gm | /trocar-senha | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 21 | gm | /campanhas | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 22 | gm | /campanhas/importar | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 23 | gm | /c/:id/mesa | OK · 3 | OK · 3 | OK · 2 | OK · 2 |
| 24 | gm | /c/:id/ficha | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 25 | gm | /c/:id/ficha/:fid | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 26 | gm | /c/:id/ficha/novo | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 27 | gm | /c/:id/ficha/:fid/editar | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 28 | gm | /c/:id/combate | OK · 2 | OK · 2 | OK · 2 | OK · 2 |
| 29 | gm | /c/:id/combate/iniciar | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 30 | gm | /c/:id/caderno (notas) | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 31 | gm | /c/:id/caderno/notas/nova | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 32 | gm | /c/:id/caderno/notas/:nid | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 33 | gm | /c/:id/caderno/notas/:nid/editar | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 34 | gm | /c/:id/caderno/sessoes | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 35 | gm | /c/:id/caderno/sessoes/nova | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 36 | gm | /c/:id/caderno/sessoes/:sid | OK · 1 | OK · 1 | OK · 1 | OK · 1 |
| 37 | gm | /c/:id/caderno/sessoes/:sid/editar | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 38 | gm | /c/:id/biblioteca | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 39 | gm | /c/:id/biblioteca/catalogo/:tipo/:slug | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 40 | gm | /c/:id/biblioteca/npcs-da-mesa | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 41 | gm | /c/:id/biblioteca/npcs-da-mesa/:nid | OK · 2 | OK · 2 | OK · 2 | OK · 2 |
| 42 | gm | /c/:id/biblioteca/minha | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 43 | gm | /c/:id/biblioteca/minha/novo | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 44 | gm | /c/:id/biblioteca/minha/:nid | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 45 | gm | /c/:id/biblioteca/minha/:nid/editar | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 46 | gm | /c/:id/campanha (Membros) | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 47 | gm | /c/:id/campanha/convites | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 48 | gm | /c/:id/campanha/ajustes | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 49 | gm | /c/:id/ajuda | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 50 | player | /conta (jogador) | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 51 | player | /campanhas (jogador) | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 52 | player | /c/:id/mesa (jogador) | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 53 | player | /c/:id/ficha/:fid (jogador) | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 54 | player | /c/:id/combate (jogador) | OK · 1 | OK · 1 | OK · 1 | OK · 1 |
| 55 | player | /c/:id/caderno (jogador) | OK · 2 | OK · 2 | OK · 2 | OK · 2 |
| 56 | player | /c/:id/biblioteca (jogador) | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 57 | player | /c/:id/campanha (jogador) | OK · 2 | OK · 2 | OK · 2 | OK · 2 |
| 58 | player | /c/:id/ajuda (jogador) | OK · 3 | OK · 3 | OK · 3 | OK · 3 |
| 59 | player | /conta/excluir (jogador) | OK · 3 | OK · 3 | OK · 3 | OK · 3 |

**Nenhum outro defeito do mesmo tipo foi encontrado** (a varredura de oclusão não acusou nenhuma falha em nenhuma tela; a tabela 2 da §1.1 já mostrava 55/55 OK de geometria antes). O único defeito do tipo «rodapé invisível» é o do teclado, e é da causa nº 3 (global) — corrigido no mecanismo, não por tela. **Ressalva do FIX-AJ2/REV27-01 (esta varredura não mede a top layer):** ela mede o scroller do `<main>` (`medirNoNavegador`, `16-rolagem.spec.mjs:159-205`); **diálogos** (`<dialog>` modal, `position:fixed` na top layer, contra a viewport de **layout**) não entram na conta. A mesma classe (layout × área visível) se manifestava neles — a folha «Dado» da Mesa, com o teclado aberto, ficava com campo e ações atrás dele (pré-existente, igual antes do AJ-2; revisão R-AJ2 §3.7); **corrigido** em FIX-AJ2/REV27-01 (`app.css:123-139`) e coberto agora por `16-rolagem.spec.mjs` «FIX-AJ2 · diálogo em folha (Mesa «Dado») respeita --vvh» — ver `evidencia\pos-fase-b\fixaj2-r27.md`.

## 6 · Testes (o que foi rodado de verdade)

| Comando | Resultado |
|---|---|
| `cd app\web && npm test` | **24 arquivos / 244 testes, 244 passed** (inclui `test\aj2-viewport.test.jsx`: 7 testes novos) — contagem reconferida no HEAD da entrega `d6d4a3d` pela revisão R-AJ2 (o 241 registrado aqui estava defasado; FIX-AJ2/REV27-02). No HEAD do FIX-AJ2 (01/01/2027): **25 arquivos / 255 testes, 255 passed** (inclui os 3 novos do FIX-AJ2 em `aj2-viewport.test.jsx`, que foi de 7 para 10) |
| `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/16-rolagem.spec.mjs` | **10 passed (5,9 min)** — 2 projetos: varredura 236/236 (com a oclusão), a11y `/conta`, troca de rota, Mesa, teclado virtual (20/20) |
| `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/13-exclusao.spec.mjs` | **6 passed (24,5 s)** — 2 projetos: os 2 testes antigos + «AJ-2: /conta/excluir — botões do fim clicáveis (hit-test) e acima do teclado virtual» |
| **re-verificação no HEAD da entrega** (`9229808` + `dist` recompilado; os outros cards já tinham commitado) — `13-exclusao` + `16-rolagem` juntos | 13-exclusão 6/6, varredura **236/236** (`run` desktop `03:04:59Z`, mobile `03:08:10Z`); 4 testes do 16-rolagem (a11y, troca de rota, Mesa, teclado) caíram com `ECONNREFUSED` no meio da corrida — o servidor efêmero morreu (outro worker rodando e2e em paralelo no mesmo `app\e2e`) — e passaram no re-run: **8 passed (2,0 min)** |

**Testes novos**
- `app\web\test\aj2-viewport.test.jsx` — `--vvh` segue a área visível (500 → 800), usa `innerHeight` sem `visualViewport`, ignora zoom por pinça, `sincronizarAlturaVisivel()` registra/reage/desliga, `main.jsx` liga antes do `createRoot`, e trava o contrato de CSS (`body{height:var(--vvh,100dvh); overflow:hidden}`, `.ms-falta` não é fixed/sticky, `.ms-auth__principal` com `overflow-y:auto` + `env(safe-area-inset-bottom)`).
- `app\e2e\tests\13-exclusao.spec.mjs` — `/conta/excluir` em 360/1280 × 2 temas: `--vvh`, linha «Falta: …» em 1/2/3 linhas, hit-test e visibilidade dos dois botões no fim, teclado aberto/fechado, Tab com foco visível, clique real em [Cancelar].
- `app\e2e\tests\16-rolagem.spec.mjs` — helper de oclusão na varredura (236 medições) + teste do teclado virtual em 5 rotas × 2 viewports × 2 temas.
- `app\e2e\helpers\oclusao.mjs` — `initVisualViewportFalso()` / `alturaComTeclado()` (teclado emulado pela `visualViewport`, como AC-010/TO-30 mandam sem aparelho).

## 7 · Limites honestos (`[NV]`)

- **Aparelho físico** (iPhone/Safari, Android/Chrome, teclado real): **`[NV]`** — só Chromium/Playwright; o teclado é **emulado** pela `visualViewport` (o critério manda assim sem aparelho). Não verifiquei o momentum, o `overscroll-behavior` real nem a barra flutuante do Safari.
- **Safari iOS com a viewport visual deslocada** (`visualViewport.offsetTop > 0`, panning da viewport visual quando o campo focado é revelado): o módulo usa a **altura** (`height`), como o protótipo; o deslocamento não é compensado. Em Chrome Android, Firefox e PWA standalone o comportamento é o de `ux\07-prototipo`. Fica registrado como `[NV]` até haver aparelho.
- **Barra inferior de navegador que não entra na `visualViewport`** (se existir em algum navegador): o `--vvh` segue a `visualViewport`; se o navegador não reportar a barra, o app fica do tamanho dela. `env(safe-area-inset-bottom)` continua somado no scroller (FIX-IB5/REV18-04).
- **Rolagem de `/conta` (IB5):** sem regressão — 16-rolagem continua 236/236 com os mesmos `scrollHeight/clientHeight` (o `--vvh` no desktop/laptop é igual ao `100dvh`; nada em CSS mudou).
- **Zoom de texto do sistema / 200 %**: não medido (fora do escopo).

SOURCES

`app\web\src\viewport.js`
 -> módulo novo: `--vvh` a partir de `visualViewport.height` + ouvintes (AJ-2)
`app\web\src\main.jsx`
 -> chama `sincronizarAlturaVisivel()` no boot (linha 16)
`app\web\src\styles\app.css`
 -> `:8-15` `body{overflow:hidden; height:var(--vvh,100dvh)}`; `:123-124` `.ms-dialogo` com `var(--vvh)`
`app\web\src\styles\auth.css`
 -> `:51` `.ms-auth__principal` (scroller + safe-area); `:189` `.ms-falta` (no fluxo)
`app\web\src\screens\Conta.jsx`
 -> `:662` `<p className="ms-falta" role="status">` (linha «Falta: …»)
`app\web\test\aj2-viewport.test.jsx`
 -> 7 testes do contrato `--vvh` + CSS
`app\e2e\helpers\oclusao.mjs`
 -> teclado virtual emulado (`visualViewport` falsa)
`app\e2e\tests\13-exclusao.spec.mjs`
 -> teste «AJ-2: /conta/excluir — botões do fim clicáveis (hit-test) e acima do teclado virtual»
`app\e2e\tests\16-rolagem.spec.mjs`
 -> `medirNoNavegador` com `oclusao` + teste «AJ-2 · teclado virtual (visualViewport)…»
`ux\07-prototipo\index.html`
 -> `:10400-10417` protótipo aprovado define `--vvh` pela `visualViewport` (referência do padrão)
`app\docs\fase-b\revisao-ib5-rolagem.md`
 -> `:110` revisão registra que `--vvh` não era definido em lugar nenhum
`ux\08-criterios-aceite.md`
 -> `:120` AC-010 (teclado virtual emulado por `visualViewport`); `:616` AC-336 (`100dvh`/`--vvh`); `:620` AC-340/TO-30 (aparelhos reais `[NV]`)
`evidencia\pos-fase-b\ib5-scroll-conta.md`
 -> IB5: contrato de rolagem, contrato dos shells e varredura que este card complementa
