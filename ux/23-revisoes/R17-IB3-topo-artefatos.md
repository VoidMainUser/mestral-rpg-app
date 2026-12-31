# R17 · Revisão do IB3 — artefatos com os ícones do topo, tema global, «< Mesa», rolagem e critérios

- **Card:** R17 (`t_b0278dd9`; DESTINO `ux\23-revisoes\R17-IB3-topo-artefatos.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `e001b369ded67d25525576e24caa719eecdffca6` — «docs(review): re-review do FIX-IB2 (IB2)» (R15b), filho de `36c6c08` (FIX-IB2) e de `52d5c6f` (IB3, objeto). No início desta revisão o HEAD era `36c6c08`; `e001b36` (só `ux\23-revisoes\R15b-IB2-fix.md`) entrou no meio — **não toca o objeto**. É o HEAD no fim, igual a `origin/main` (sem push pendente).
- **Objeto:** commit `52d5c6f` («docs(ux): icones do topo, tema global e < Mesa nos artefatos») — **11 arquivos, +917/−178**: `ux\03-arquitetura-informacao.md`, `ux\08-criterios-aceite.md`, `ux\04…07\index.html` + os 4 `README.md` e `evidencia\pos-fase-b\ib3-icones-artefatos.md`. **Nada em `app\web\`, `app\e2e\`, `ux\24`, `ux\25`, `decisoes\` ou `web\` do original.**
- **Em paralelo (não revisado):** untracked `app\e2e\tests\zz-r16-medicao.spec.mjs` (R16) e IB4 em andamento fora do commit. A conferência de `app\web` não foi necessária (o IB3 não toca o app).
- **Método:** leitura integral do diff dos 11 arquivos; leitura de `ux\24` (IB1 pós-FIX-IB1/R14b), `ux\25` (IB2 + FIX-IB2 `36c6c08`), `R14\R14b\R15\R15b`; **medição própria em Chromium** (Playwright de `app\e2e`, `http.server` local na porta 8171): DS 1440×1000 (`window.__medicao`, parse de `<symbol>`/`<use>` com `getBBox()`, medidas de C42/C66/C69), wireframes 1440 (95 telas, cabeçalhos, «← Mesa»), mockups 1440 (232 quadros: botões/rótulos/`aria-current`/«< Mesa»/ícone do tema/`<use>`), protótipo 1280×720 e 360×800 (cliques reais: tema, `?`, ⚙, «< Mesa», papel Jogador, `/campanhas`, `/conta`, hover do `← Campanhas`); parse próprio dos 33 TO × AC-311…343; `curl` + `sha256sum` contra o Git Pages. Nada corrigido — só este arquivo.
- **Visão por imagem:** `vision_analyze` segue indisponível (429 nas rodadas anteriores) — nenhum PNG foi olhado a olho; a conferência visual apoia-se em DOM/geometria/rendering no Chromium.

---

## 1 · Veredito do IB3: **AJUSTES**

**0 Bloqueadores · 4 Atritos · 8 Polimentos.**

O essencial está feito e se sustenta na medição própria: o sprite dos artefatos tem os **5 `<symbol>` do topo byte-idênticos** aos de `ux\25\…\sprite-topo.svg` (`#i-engrenagem` dentes+furo, `#i-sol`, `#i-lua`, `#i-ajuda`, `#i-seta-esquerda`), **todos dentro do `<svg>`** (DS 25/25, mockups 27/27, protótipo 37/37; wireframes sem `<use>`) e **0 `<use>` renderizado com `getBBox().width === 0`** (DS 249 visíveis + 10 ocultos; mockups 1157 visíveis + 349 ocultos; protótipo 0 em todas as rotas medidas) — o REV17-01 do IB2 não voltou. O DS fecha **124 tokens · 69 componentes · 90 pares × 2 · 64 alvos × 2 · 0 falhas** (min lado 44), com C66–C70 presentes e C66/C67 nos números que o IB2 aprovou (44×44/glifo 24; 8+44+6+140+6+148+8=360; x 204/256/308). O protótipo alterna o tema no topo **sem `render()`** (hash igual, foco no botão, anúncio único, rótulo/ícone trocando), `?` → Ajuda, ⚙ → Membros (jogador sem sub-abas, «< Mesa» acima do kicker), «< Mesa» → `/c/cr/mesa` (69×44, `static`, primeiro no `<main>`), Ajuda vinda das configurações → «Mesa» → `/c/cr/mesa` com `?` como único `aria-current`, 0 `?`/⚙ fora de `/c/:id/*`; `ux\08` tem **AC-311…AC-343 = TO-01…TO-33 um-a-um** (títulos iguais, mesma prioridade, 16 P0/17 P1; **343** IDs únicos `AC-001…AC-343`) e as emendas AC-013/016/017/024/043/281 feitas; o Pages serve 5/5 URLs com **200 e hash == HEAD**.

O que impede APROVADO são **contradições residuais de literal/estado entre os artefatos e o que o IB2/FIX-IB2 aprovou** — nenhuma quebra de layout ou de fluxo: (a) `aria-label="Campanha"` ainda pedido em AC-097 e no passo P-77 do roteiro (e em `ux\03:458` e `ux\04:5461`), contra AC-332/AC-343 (**REV19-01**); (b) o botão de tema dos mockups tem `aria-label`/`title` do estado escuro nos **44 quadros claros** (**REV19-02**); (c) o palco claro do C42 no DS mostra **lua** + «tema claro» (**REV19-03**); (d) o hover do `← Campanhas` do protótipo não recebeu o seletor corrigido no FIX-IB2 e o fundo não muda (**REV19-04**). Os 8 polimentos são números/frases de doc não varridos (sol r 6,6→9,1; «8 dentes» a 20 px; «6 estados»; aritmética 88≠90 / 59≠64; amostra antiga do C42; DEL-02 sem `aria-current`; «⚙ Campanha» no resto do `ux\03`; «Rever apontamentos» do protótipo).

---

## 2 · Achados `REV19-xx`

### REV19-01 · Atrito · Dono: ux (IB3 — critérios/IA) e ux/04
- **Evidência:** `ux\08-criterios-aceite.md:690` (AC-097): «o **⚙ Campanha** aparece para o jogador (`aria-label="Campanha"`, AC-281)» e a nota M3 repete «(`aria-label="Campanha"`)»; `:871` (P-77): «**Jogador:** `⚙` visível (`aria-label="Campanha"`)»; `ux\03-arquitetura-informacao.md:458` (§3.8): «**⚙ Campanha** no cabeçalho — visível a **todos**, `aria-label="Campanha"`»; `ux\04-wireframes\index.html:5461` (CM-04): «o `⚙` continua visível ao jogador (aria-label «Campanha»)». Contradiz `ux\08:609` (AC-332: «nenhum `aria-label="Campanha"` remanescente no `⚙`»), `:626` (AC-343: «0 ocorrência de `aria-label="Campanha"` no `⚙`») e `ux\03:370` (§3.6: «nunca `aria-label="Campanha"`»). O IB3 anotou AC-043/AC-281 mas não AC-097/P-77 nem as duas outras linhas.
- **Correção mínima:** trocar o literal por `Configurações da campanha` em AC-097/P-77 (com nota «emenda IB3 — AC-332»), em `ux\03:458` e em `ux\04:5461`.

### REV19-02 · Atrito · Dono: ui (mockups 06)
- **Evidência:** `ux\06-mockups\index.html:2267-2272` (`btnTemaTopo`) fixa `aria-label="Mudar para o tema claro"` e `title="Tema escuro — toque para claro"` em todos os quadros; nos quadros de **tema claro** o glifo visível é `#i-sol` (`[data-tema="claro"] .ic-tema-claro`), então o nome/título descrevem a ação errada. Medido nos 232 quadros: **21 telas claras (44 quadros)** com `#i-sol` + rótulo «Mudar para o tema claro» (`m3, c1, c2, c5, av01c, av02c, av04c, av07c, ct01c, ct02c, ct03c, iv01c, iv02c, iv03c, iv04c, ln01c, ln05c, cm01c, cm03c, cm04c, cm05c`); os 188 quadros escuros estão certos (`#i-lua` + «Mudar para o tema claro»). Contra AC-325/TO-15 (`aria-label` = ação: no claro «Mudar para o tema **escuro**») e contra o C66 do DS, que traz o estado claro com o rótulo certo. A evidência reconhece o rótulo estático; os mockups são a referência do IB4/U6.
- **Correção mínima:** passar o tema do quadro a `btnTemaTopo(tema)` (rótulo/título e `<use>` coerentes) — ou, no alternador de revisão do quadro (linha ~5250, `wrap.setAttribute('data-tema', tema)`), trocar também `aria-label`/`title` do `.ms-topo-btn`.

### REV19-03 · Atrito · Dono: ui (DS 05 — C42)
- **Evidência:** `ux\05-design-system\index.html:6404` é o palco **`data-tema="claro"`** do C42 e `:6412` traz `<button class="ms-topo-btn" aria-label="Mudar para o tema claro" title="Tema escuro — toque para claro">…<use href="#i-lua">`: no **claro**, mostra **lua** (deveria ser `#i-sol`) e o nome do estado escuro (deveria ser «Mudar para o tema escuro»/«Tema claro — toque para escuro»). Medido no Chromium. O C66 tem o estado claro correto (`#i-sol` + «Mudar para o tema escuro», `:8213`); o palco C42 é o único `[data-tema="claro"]` do DS com o botão de topo.
- **Correção mínima:** no palco claro do C42, usar `#i-sol` com `aria-label="Mudar para o tema escuro"` e `title="Tema claro — toque para escuro"`.

### REV19-04 · Atrito · Dono: ui (protótipo 07) / frontend (IB4)
- **Evidência:** `ux\07-prototipo\index.html:1227` recebeu `.app-cab__voltar:hover{ background: var(--cor-superficie-2); … }` (**0,2,0**) — perde para `.ms-btn--terciario:hover:not(:disabled)` (**0,3,0**, `:419` do mesmo arquivo), que põe `background: var(--cor-superficie-1)`. Medido com `page.hover` em 1280 (claro): `← Campanhas` em hover fica `rgb(250, 245, 233)` = fundo do `.app-cab` (`rgb(250,245,233)`); deveria ser `rgb(255, 252, 244)`. É o REV17-03 do R15 que o FIX-IB2 corrigiu em `ux\25\css\extensoes-topo.css:56` (`.app-cab .app-cab__voltar:hover`, R15b mediu 13,01/17,14) e que o IB3 (anterior ao FIX) copiou sem o ajuste. O mesmo seletor fraco está no C42 do DS (não exercitado estático) e o mockup 06 não tem regra de hover.
- **Correção mínima:** adotar `.app-cab .app-cab__voltar:hover` (0,3,0) no protótipo; conferir o C42 do DS.

### REV19-05 · Polimento · Dono: ui (mockups 06 — texto)
- **Evidência:** `ux\06-mockups\index.html:2183` ainda diz «No app, o controle de tema (C22) vive em **Ajuda → «Este dispositivo» → Aparência** — não no cabeçalho (ux/03 §6.4).» — o README foi corrigido no mesmo commit, mas a frase do documento (bloco «Dois temas, o escuro é o padrão») ficou, contra os próprios quadros (botão de tema em todo cabeçalho) e AC-024 emendado.
- **Correção mínima:** reescrever a frase: dois controles sincronizados (botão do topo + segmented da Ajuda).

### REV19-06 · Polimento · Dono: ui (DS 05 — C68)
- **Evidência:** o C68 repete as duas alegações que o FIX-IB2 (`36c6c08`) corrigiu em `ux\25\02-analysis\01-icones-catalogo.md:13,32`: `ux\05:8339` «#i-sol (REFEITO): … 8 raios soltos (**r 6,6→9,1**, traço 2…)» — o `sprite-topo.svg` tem `M12 2.4v2.5` ⇒ **r 7,1→9,6**; `:8320` «Piso de 20 px (medido): engrenagem mantém **furo e 8 dentes**» — a 20 px o AA fecha as diagonais: **furo + 4 dentes cardeais + 4 pontas** (vale ideal 1,77 px).
- **Correção mínima:** copiar as frases corrigidas do `ux\25` (`r 7,1→9,6`; «furo + 4 dentes cardeais + 4 pontas»).

### REV19-07 · Polimento · Dono: ui (DS 05 + README 05)
- **Evidência:** «6 estados» em `ux\05\index.html:8554` («C66 botão de topo só-ícone (44×44, glifo 24, **6 estados**)») e em `ux\05-design-system\README.md:90`; o C66 documenta **5 estados** + a linha «Desabilitado: **não existe** no topo» (`:8215-8222`). É o REV17-05 do R15 reentrando.
- **Correção mínima:** «5 estados (+ desabilitado inexistente)».

### REV19-08 · Polimento · Dono: ui (DS 05 + README 05 — aritmética)
- **Evidência:** `ux\05\index.html:8542`: «**90** pares medidos no navegador (53 do DS + 7 do Auth v2 + 8 da exclusão de conta + 7 do convite por e-mail + 2 da landing + 11 de Sua conta e membros…)» = **88** (faltam «+ 2 da barra de topo»); `:8544`: «**64** elementos medidos … (18 do DS + 5 do Auth v2 + 8 … + 11 do convite + 6 da landing + 11 de Sua conta e membros)» = **59** (faltam «+ 5 do topo»). O mesmo em `ux\05-design-system\README.md:25-26`. Os totais vivos (`90`, `64`) estão certos (medidos); só as somas das parcelas não fecham.
- **Correção mínima:** acrescentar os 2 pares (C66 hover/destino atual em hover) e os 5 alvos (← Campanhas, tema, Ajuda, ⚙, «< Mesa») às duas listas.

### REV19-09 · Polimento · Dono: ui (DS 05 — C42 anatomia)
- **Evidência:** `ux\05\index.html:6440-6448` (C42 «Anatomia e consumo → Estrutura») ainda mostra o cabeçalho antigo: `<button class="ms-btn … ms-cab__ajuda" aria-label="Ajuda">` e `<p class="ms-cab__secao">⚙ Campanha</p>`; `:6463` lista a classe `.ms-cab__ajuda`; o comentário CSS `:1665` fala da «faixa «⚙ Campanha»». O palco C42 (`:6377+`) foi atualizado (3 botões + «< Mesa») e a anatomia não.
- **Correção mínima:** atualizar a amostra/anotação do C42 (3 botões `.ms-topo-btn` + `.app-cab__acoes` + `voltar-mesa`, sem `ms-cab__ajuda`/`ms-cab__secao`).

### REV19-10 · Polimento · Dono: ui (mockups 06 — DEL-02)
- **Evidência:** o quadro **DEL-02** («Ajuda → bloco «Conta»», `ux\06:4004`) renderiza os 3 botões do `cab()` sem `aria-current="page"` no `?` (medido em `q-del02-360` e `q-del02-1280`: `aria-current` vazio), enquanto `a1` (mesma rota `/c/:id/ajuda`) marca `Ajuda=page`. Falta `topAtual: 'ajuda'` no registro do DEL-02. (O «DEL-02» citado no README como tendo «< Mesa» é o **`ivdel02`** — esse está certo; verificado.)
- **Correção mínima:** `topAtual: 'ajuda'` em `del02` (`ux\06:4006`).

### REV19-11 · Polimento · Dono: ui (IA 03 — nomenclatura)
- **Evidência:** `ux\03-arquitetura-informacao.md:474` (§4, matriz GM×Jogador: «| **⚙ Campanha** | Membros · Convites · Ajustes …») e `:579` (§7: «| **Jogador abre ⚙ Campanha** |») mantêm o nome antigo; o IB3 renomeou §3.6 para «Configurações da campanha» (`:370`). Também `ux\08:83,168,806` e `ux\03:108` usam «⚙ Campanha» como nome (não como literal de `aria-label`).
- **Correção mínima:** renomear para «⚙ Configurações» nas duas linhas (e, se barato, no restante da prosa).

### REV19-12 · Polimento · Dono: ui (protótipo 07 — «Rever apontamentos»)
- **Evidência:** em `viewAjuda` (`ux\07:7440-7449`) a origem vinda das configurações é normalizada para `origem='mesa'` (para o `VoltarLink` e para o `apont`), então o botão aparece como «Rever apontamento da aba **Mesa**» (`:7468`); mas `H['rever-apontamentos']` (`:10054-10055`) relê `UI.abaOrigemAjuda` (= `'campanha'`, `:3977`) e chama `religarApontamento(uid, 'campanha')` — não existe apontamento `campanha` (`APONTAMENTOS`, `:3693-3699`), o toast diz «Apontamento religado para a aba campanha» e nada é religado. Caminho: ⚙ → Membros → `?` → «Rever apontamento da aba Mesa».
- **Correção mínima:** normalizar a origem também no handler (ex.: `origem === 'campanha' ? 'mesa' : origem`) ou guardar a origem já normalizada.

---

## 3 · Conferência do foco (medição própria, Chromium, HEAD `e001b36`)

| Item | Resultado | Evidência |
|---|---|---|
| **DS — contagens vivas** | **ok** | `window.__medicao` em 1440×1000: **124** tokens (`:root`, 124 únicos), **69** componentes, **90** pares × 2 temas (**0 falhas**; min texto 4,68 / 4,65; min UI 3,17 / 3,27), **64** alvos × 2 (**0 falhas**; min lado 44), 0 erro de console, 0 âncora quebrada. `[data-total-tokens]` e `[data-total-componentes]` preenchidos pelo JS em 124/69 (4+4 ocorrências). |
| **DS — tokens novos (§2.18)** | **ok** | `--icone-topo: 24px`, `--esp-topo: 8px`, `--faixa-subabas-visivel: 45px` no `:root` e na tabela 2.18 com nome/valor/uso; iguais nos 2 temas; nenhuma cor nova; 49 de 124 sobrescritos no claro (bate com o DS). |
| **DS — C66…C70** | **ok com ressalvas** | 5 fichas presentes (`#c66`…`#c70`): C66 `.ms-topo-btn` 44×44 (medido 44×44 nos 4 botões de topo), glifo 24, 5 estados + desabilitado inexistente, `aria-current` = fundo + borda + barra 16×3; C67 ordem tema → Ajuda → ⚙, 8+44+6+140+6+148+8=360, x 204/256/308; C68 os 5 símbolos; C69 «< Mesa» 69,33×44; C70 barra pública/conta. C66/C67 trazem os números do IB2 (8,85/9,77 · 13,01/17,14 · 6,97/5,33 · 11,05/6,12). Ressalvas: REV19-03, 06, 07, 08, 09. |
| **Sprite/`<svg>` — DS** | **ok** | 25 `<symbol>`, **0 fora do `<svg>`**; 259 `<use>`: 249 renderizados, **0 com `getBBox().width === 0`**, 10 em ancestral oculto; os 5 do topo = `sprite-topo.svg` (byte a byte após normalizar espaço). |
| **Sprite/`<svg>` — mockups 06** | **ok** | 232 quadros; 27 `<symbol>`, **0 fora do `<svg>`**; 1506 `<use>`: 1157 renderizados, 349 ocultos, **0 vazios** (`getBBox().width === 0`). |
| **Sprite/`<svg>` — protótipo 07** | **ok** | 37 `<symbol>` dentro do `<svg>` (0 fora); **0 `<use>` vazio** em mesa, ajuda, membros (M e J), convites, ajustes, `/campanhas`, `/conta`; nenhum erro de console. |
| **Wireframes (04)** | **ok com 1 literal (REV19-01)** | 95 `.screen` · 190 `.wf` · 0 `<use>`/`<symbol>`; **65 cabeçalhos `.wf-hd`**: 54 de campanha (40 M + 14 J) todos `… ☾ ? ⚙` (desktop: `☾ Tema → ? Ajuda → ⚙ Configurações`), 11 de shell/conta com `☾`; 29 telas de authbar com `☾`; s0 (splash) sem cabeçalho. `← Mesa` em **8 telas** (`g1, g2, g3, iv01, cm03, cm03t, cm03u, cm04`) — nas 7 com `.subtabs` está **antes** delas; em `cm04` (jogador) antes do kicker; ausente das sub-abas de Caderno/Biblioteca (`k1,k2,k4,b1,b2,b4,b5`). Nenhum `#i-sol` no lugar do ⚙ (sem SVG em wireframe; glifos de texto). |
| **Mockups (06)** | **ok com 3 ressalvas** | 116 telas · 232 quadros; **39 telas com 3 botões** (M e J, 2 viewports) — ordem única `Mudar para o tema claro | Ajuda | Configurações da campanha`; **72 telas com 1 botão** (auth, conta, convite, landing); 5 sem botão (s0, s0c, av08, ln02, cmog — splash/redirect/boot/OG); `aria-current`: `a1`→Ajuda; `g3, e-dlg, iv01*, iv02*, ivdel02, cm03*, cm04*`→Configurações; 0 buttons `Configurações` sem `<use href="#i-engrenagem">`; **«< Mesa»** em `g3, e-dlg, iv01*, iv02*, ivdel02, cm03*, cm04*` (href `/c/1/mesa`, `aria-label="Voltar para a Mesa"`, `span.voltar-link` antes das sub-abas/kicker); **0** em `m1/m2/m3/m9v/f1/c1/a1/ivdel01`. Ressalvas: REV19-02 (rótulo claro), REV19-05 (texto), REV19-10 (DEL-02). |
| **Protótipo (07) — tema** | **ok** | 1280×720: mesa → clique → `data-tema=claro`, hash igual, foco no botão (`Mudar para o tema escuro`), `<use>` vira `#i-sol`, `localStorage=claro`, `#tema-anuncio` = «Tema claro ativado — vale só neste aparelho.»; alternar de volta restaura. Segmentado da Ajuda ↔ botão do topo sincronizados nos 2 sentidos (`aria-pressed` [true,false]→[false,true] e topo `#i-sol`/«Mudar para o tema escuro»). `/conta` e `/campanhas`: 1 botão de tema (44×44), alterna. |
| **Protótipo — `?` / ⚙ / «< Mesa»** | **ok** | Mesa (M): 3 botões 44×44 sem `aria-current`. `?` → `#/c/cr/ajuda`, `?` = `aria-current="page"`, `VoltarLink` «Mesa» → `#/c/cr/mesa`. ⚙ → `#/c/cr/campanha` (Membros), ⚙ atual, `.voltar-mesa` 69×44, `position: static`, primeiro filho do conteúdo, **antes das sub-abas**; clique → volta a `#/c/cr/mesa`. Convites e Ajustes idem (⚙ atual + «< Mesa»). Ajuda vinda de ⚙: voltar «Mesa» → `#/c/cr/mesa`, só `?` atual. **Jogador** (Rafa): 3 botões iguais; ⚙ → Membros com **0 sub-abas**, «< Mesa» antes do kicker, volta à Mesa; tema alterna. `/campanhas` e `/conta`: 0 `?`, 0 ⚙. 360×800: botões em x 204/256/308, ← 44 em x 8, título 140, 0 overflow; Membros: «< Mesa» 69×44 em y 124, sub-abas 45 em y 184, h1 em y 263. 0 erro de console. |
| **Protótipo — becos** | **ok** | nenhum `<a>`/botão de topo sem destino nas rotas medidas; `?`, ⚙, «< Mesa», tema e voltar levam a rotas existentes; 0 tela morta introduzida. |
| **IA `ux\03`** | **ok com ressalvas** | §0 (parágrafo IB1/IB2/IB3 + tema), §2.2, §3.6 (⚙ = «Configurações da campanha», «< Mesa» C69, Ajuda de configurações → «Mesa»), §6.4 (2 controles), §9.1/9.2/9.4, §10.1, §11, §12 coerentes com o IB2/R14b (destino `/c/:id/mesa`, `aria-current` por pathname). Ressalvas: REV19-01 (`:458`), REV19-11 (`:474`, `:579`). |
| **Critérios `ux\08`** | **ok com 1 ressalva** | §2.1.6 AC-311…AC-343 = **TO-01…TO-33 um-a-um** (títulos idênticos aos do `ux\24`, mesma prioridade, **16 P0 / 17 P1**); 343 IDs únicos `AC-001…AC-343`; matriz §3.15, cobertura §3.14, proveniência e totais (343) atualizados; **emendas** AC-013/016/017/024/043/281 presentes; P-58/P-60 emendados; §3.18 P-78…P-81; sem contradição nova contra AC-043/AC-281 (anotadas). Ressalva: REV19-01 (AC-097/P-77). |
| **Pedido do dono (4 pontos) + R14b** | **ok** | engrenagem real (dentes+furo, distinta do sol — 5 símbolos idênticos ao IB2 aprovado); sol/lua (ícone = tema atual; espelhado nos dois sentidos); «< Mesa» (C69, 69×44, static, acima das sub-abas/kicker, destino `/c/:id/mesa`); refletido em wireframes, DS, mockups e protótipo; `aria-current` por pathname (Ajuda de configurações: só `?`). |
| **Pages** | **ok** | `https://voidmainuser.github.io/mestral-rpg-app/ux/04-wireframes/` · `…/05-design-system/` · `…/06-mockups/` · `…/07-prototipo/` · hub `/` → **HTTP 200** e `sha256` do corpo **igual** a `git show HEAD:<path>` (04 `a7ba01eb…`, 05 `d6a6c2c2…`, 06 `a291267b…`, 07 `2b0380b2…`, hub `92031ecb…`). `mestral-rpg.com.br/ux/05-design-system/` é o app (Fly), não o Pages — 404 do app, fora do escopo. |
| **Contagens do pacote** | **ok** | 95 telas de wireframe / 190 `.wf`; 116 telas / 232 quadros de mockup; DS 124/69/90/64; 343 ACs; 49 rotas do protótipo não recontei (fora do foco). |

---

## 4 · O que não foi verificado

- **PNGs a olho:** `vision_analyze` indisponível (429) — nenhum print foi olhado; a leitura das formas dos ícones é a herança do IB2/R15 e a comparação byte a byte dos 5 `<symbol>` com `sprite-topo.svg`.
- **Mockups em 360 e no alternador «Tema do quadro»:** medição de DOM/`<use>` feita em 1440×1000 (todos os 232 quadros no DOM); não cliquei o alternador de revisão de cada quadro nem re-medi a geometria em 360 — coberto pelo IB2/R15 (36 quadros) e pelo protótipo em 360.
- **Wireframes em 360 e no alternador «Tema (prévia)»:** medido em 1440; não re-medi overflow/quadros em 360 (o IB3 não mudou layout; só cabeçalho/glifos).
- **Protótipo — varredura de rolagem e as 49 rotas:** não percorri todas; medi as 7 rotas do topo + jogador; a rolagem de `/conta` é do IB5.
- **Leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS, Firefox, alto contraste, zoom 200 %, MED-5S (TO-02):** `[NV]`, como o pacote declara.
- **App real com backend (IB4) e `app\web`:** fora do objeto; não lido.
- **`web\` do original:** não lido (proibido pelo card).
- **`zz-r16-medicao.spec.mjs` (R16, untracked) e IB4 em andamento:** não lidos/revisados.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R17-IB3-topo-artefatos.md
 -> este arquivo (R17; achados REV19-01…12)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\ib3-icones-artefatos.md
 -> evidência do IB3: mapa por arquivo, contagens, medições
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md:609,626,690,871
 -> AC-332/AC-343 (0 aria-label="Campanha") × AC-097/P-77 (REV19-01); §2.1.6 AC-311…AC-343
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md:370,458,474,579
 -> §3.6 correto × §3.8/§4/§7 desatualizados (REV19-01/11)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html:964-980,5461
 -> headM/headD ☾ ? ⚙; CM-04 cita «aria-label «Campanha»» (REV19-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html:6404,6412,6440-6448,8320,8339,8542,8544,8554
 -> C42 palco claro (REV19-03), anatomia antiga (REV19-09), C68 (REV19-06), aritmética (REV19-08), «6 estados» (REV19-07)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\README.md:25-26,90
 -> aritmética e «6 estados» repetidos (REV19-07/08)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html:2183,2267-2272,4004
 -> texto «não no cabeçalho» (REV19-05), btnTemaTopo rótulo estático (REV19-02), DEL-02 sem topAtual (REV19-10)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:419,1227,7440-7449,10054-10055
 -> hover 0,2,0 (REV19-04), origem normalizada × rever-apontamentos (REV19-12)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\02-analysis\01-icones-catalogo.md:13,32
 -> sol r 7,1→9,6; piso de 20 px corrigidos pelo FIX-IB2 (base do REV19-06)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\css\extensoes-topo.css:56
 -> .app-cab .app-cab__voltar:hover (0,3,0) — o que o protótipo precisa adotar (REV19-04)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\sprite-topo.svg
 -> 5 símbolos do topo (comparados byte a byte com os artefatos)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> TO-01…TO-33 (títulos/prioridades conferidos contra AC-311…AC-343)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R15-IB2-topo-ui.md
 -> REV17-01…07 (origem dos resíduos REV19-02/03/04/06/07)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R15b-IB2-fix.md
 -> FIX-IB2 APROVADO (36c6c08) — HEAD da conferência
```
