# R17b · Re-review curto do FIX-IB3 — confirmar os REV19-01…12 do R17

- **Card:** R17b (`t_f96f4a83`; DESTINO `ux\23-revisoes\R17b-IB3-fix.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `4bea404b72149a395a66e5bb2bac417385498922` — «docs(ux): registra publicacao do FIX-IB3 (R17)», filho de `ffe2773` («docs(ux): ajustes da revisao R17 (IB3)»), filho de `c0b1516` (R16, que já estava no worktree). É o HEAD no início e no fim da conferência, igual a `origin/main` (`git ls-remote` = `4bea404…`; sem push pendente). O commit desta revisão é o único que vem depois (ver `metadata.commits`).
- **Objeto:** diff `bb10b27..4bea404` — **`ffe2773`: 8 arquivos, 144+/34−** (7 artefatos + `evidencia\pos-fase-b\fixib3-r17.md` novo: `ux\03-arquitetura-informacao.md`, `ux\04-wireframes\index.html`, `ux\05-design-system\index.html`, `ux\05-design-system\README.md`, `ux\06-mockups\index.html`, `ux\07-prototipo\index.html`, `ux\08-criterios-aceite.md`) + **`4bea404`: 1 arquivo, +11** (só a evidência, §5 Publicação). **Nada em `app\web\`, `app\e2e\`, `ux\24`, `ux\25`, `decisoes\` ou `web\` do original.**
- **Em paralelo (não revisado/não lido como evidência):** worktree com 4 arquivos modificados de outro card (FIX-IB5/IB4 em andamento) — `app\e2e\tests\16-rolagem.spec.mjs`, `app\web\src\components\auth.jsx`, `app\web\src\styles\auth.css`, `app\web\test\rolagem.test.jsx` — fora do commit do FIX-IB3 e fora deste veredito.
- **Método:** leitura de `R17-IB3-topo-artefatos.md` (REV19-01…12), `fixib3-r17.md` e do diff `bb10b27..4bea404`; greps de controle; parse próprio dos 33 TO × AC-311…343; **medição própria em Chromium** (Playwright de `app\e2e`, servidor estático local): DS 1440×1000 e 360×800 (`window.__medicao`, `<symbol>`/`<use>` com `getBBox()`), wireframes 1440, mockups 1440 e 360 (232 quadros: rótulo/título/glifo visível por tema + alternador `#q-m3-360` + `#t-del02`), protótipo 1280×720 (hover real do `.app-cab__voltar` nos 2 temas; fluxo ⚙ → Membros → `?` → Ajuda → «Rever apontamento»); `curl` + `sha256` contra o Git Pages. Nada corrigido — só este arquivo.
- **Visão por imagem:** `vision_analyze` segue indisponível (429 nas rodadas anteriores) — nenhum PNG olhado a olho; a conferência visual apoia-se em DOM/geometria/`getComputedStyle` no Chromium.

---

## 1 · Veredito do FIX-IB3: **APROVADO**

**REV19-01…12 todos CORRIGIDOS (12/12), 0 abertos** (4 atritos + 8 polimentos fechados). **0 observações residuais.**

O FIX-IB3 aplicou exatamente as 12 correções mínimas pedidas pelo R17 sem redesenhar nada do que o R17 já aprovava: o literal proibido `aria-label="Campanha"` sumiu de AC-097/P-77 (`ux\08:690,871`), de `ux\03:458` e de `ux\04:5461` (só restam as **proibições** em AC-332/AC-343/P-79, `ux\03:370,925` e `ux\05:8187`); o botão de tema dos mockups agora segue o tema do quadro (helper `ROTULO_TEMA`/`aplicarRotuloTema`, aplicado no `boot()` e no alternador) e os **42 quadros claros com botão** exibem `#i-sol` + «Mudar para o tema escuro», com os 180 escuros coerentes (`#i-lua` + «Mudar para o tema claro»), **0 erro em 222**; o palco claro do C42 mostra `#i-sol` + «Mudar para o tema escuro» (`ux\05:6413`); o hover do `← Campanhas` do protótipo subiu para `.app-cab .app-cab__voltar:hover` (`ux\07:1228`) e **muda o fundo de verdade nos 2 temas** (medido: `rgb(255,252,244)` claro = 17,14:1; `rgb(38,34,28)` escuro = 13,01:1); e os 8 polimentos fecharam por inteiro — frase dos 2 controles (`ux\06:2183`), C68 com `r 7,1→9,6` e «furo + 4 dentes cardeais + 4 pontas» (`ux\05:8325,8344`), «5 estados + desabilitado inexistente» (`ux\05:8559` + README:90), aritmética 90/64 fechando nas parcelas (`ux\05:8547,8549` + README:25-26), anatomia do C42 atualizada (`ux\05:6441-6468`), DEL-02 com `topAtual: 'ajuda'` (`ux\06:4021`), «⚙ Configurações» em `ux\03:474,579` e o «Rever apontamento» do protótipo religando a aba Mesa de fato (`ux\07:10055-10062`).

**Contagem:** CORRIGIDOS **12** · ABERTOS **0**.

---

## 2 · REV19-01…12 — item a item (HEAD `4bea404`)

| Achado (R17) | Estado | Evidência no HEAD (`arquivo:linha` / medição própria) |
|---|---|---|
| **REV19-01 · Atrito** — `aria-label="Campanha"` residual em AC-097/P-77, `ux\03:458` e `ux\04:5461` | **CORRIGIDO** | `ux\08:690` (AC-097): «o **⚙ Configurações** aparece para o jogador (`aria-label="Configurações da campanha"`, AC-281)» + nota M3 ajustada + «*Emenda FIX-IB3/R17: literal alinhado à AC-332/AC-343*»; `ux\08:871` (P-77): «`⚙` visível (`aria-label="Configurações da campanha"` — emenda FIX-IB3/AC-332)»; `ux\03:458`: «visível a **todos**, `aria-label="Configurações da campanha"`»; `ux\04:5461` (CM-04): «(aria-label «Configurações da campanha» — emenda FIX-IB3/R17)». `grep 'aria-label="Campanha"'` em `ux\03…08`: **só as proibições** — `ux\03:370` («nunca `aria-label="Campanha"`»), `ux\03:925` (lista de superados), `ux\05:8187` («nunca `aria-label="Campanha"` no ⚙»), `ux\08:609` (AC-332), `ux\08:626` (AC-343), `ux\08:879` (P-79) — **0 ocorrência afirmativa**. Medição DOM dos wireframes: `[aria-label="Campanha"]` = **0**; CM-04 exibe «Configurações da campanha», sem o literal antigo. |
| **REV19-02 · Atrito** — botões de tema dos mockups com rótulo/título do estado escuro nos 44 quadros claros | **CORRIGIDO** | `ux\06:2276-2290`: `ROTULO_TEMA` (escuro → «Mudar para o tema claro»/«Tema escuro — toque para claro»; claro → «Mudar para o tema escuro»/«Tema claro — toque para escuro») + `aplicarRotuloTema(raiz, tema)`; `:5231` aplica no `boot()` a todo `.mk-frame-wrap[data-tema="claro"]`; `:5270` aplica no alternador `.mk-tw`. **Medição própria (1440):** 232 `.mk-frame-wrap` = **44 claros + 188 escuros**; **222 com botão de tema** (42 claros + 180 escuros) e 10 sem botão (s0/s0c/av08/ln02/cmog); nos 222: **0 rótulo/título/glifo errado** — 42/42 claros com `#i-sol` + «Mudar para o tema escuro» + «Tema claro — toque para escuro»; 180/180 escuros com `#i-lua` + «Mudar para o tema claro» + «Tema escuro — toque para claro». Os 2 claros sem botão são os quadros de **S0C** (splash, sem botão de tema por desenho). Alternador `#q-m3-360`: estado inicial claro (`#i-sol`/«Mudar para o tema escuro»); clique em **Escuro** → `#i-lua`/«Mudar para o tema claro»/«Tema escuro — toque para claro» (medido). |
| **REV19-03 · Atrito** — palco claro do C42 no DS com lua + «tema claro» | **CORRIGIDO** | `ux\05:6413` (palco `data-tema="claro"` do C42): `aria-label="Mudar para o tema escuro"`, `title="Tema claro — toque para escuro"`, `<use href="#i-sol">` — medido no Chromium: 44×44. Palco escuro do C42 (`:6382`, sem `data-tema`): `#i-lua` + «Mudar para o tema claro». C66 segue correto. |
| **REV19-04 · Atrito** — hover do `← Campanhas` do protótipo perde em especificidade | **CORRIGIDO** | `ux\07:1228`: `.app-cab .app-cab__voltar:hover{ background: var(--cor-superficie-2); color: var(--cor-texto); }` (**0,3,0**, depois de `.ms-btn--terciario:hover:not(:disabled)` a 0,3,0) — mesmo seletor de `ux\25-barra-topo-icones-ui\css\extensoes-topo.css:56`. **Hover real próprio (1280×720, `page.hover` em `#/c/cr/mesa`):** claro → antes `rgba(0,0,0,0)` → hover **`rgb(255,252,244)`** (cabeçalho `rgb(250,245,233)`), texto `rgb(31,24,14)` = **17,14:1**; escuro → hover **`rgb(38,34,28)`** (cabeçalho `rgb(28,25,21)`), texto `rgb(242,232,213)` = **13,01:1**; `:hover` casado nos 2. O C42 do DS é palco estático (sem regra de hover própria — nada a medir). |
| **REV19-05 · Polimento** — frase «não no cabeçalho» em `ux\06:2183` | **CORRIGIDO** | `ux\06:2183` reescrita: «No app, o tema tem **dois controles sincronizados**: o botão do topo (C66, 44×44, lua/sol, em todos os cabeçalhos) e o segmented **Ajuda → «Este dispositivo» → Aparência** (C22, ux/03 §6.4).» `grep 'não no cabeçalho'` em `ux\06-mockups\index.html` = **0**. |
| **REV19-06 · Polimento** — C68 com «r 6,6→9,1» e «8 dentes» a 20 px | **CORRIGIDO** | `ux\05:8344`: «#i-sol (REFEITO): disco r 4,2 + 8 raios soltos (**r 7,1→9,6**, traço 2, ponta redonda)…»; `ux\05:8325`: «Piso de 20 px (medido): engrenagem mantém **furo + 4 dentes cardeais + 4 pontas** · sol mantém 8 raios soltos · 16 px não é suportado». `grep '6,6→9,1'` em `ux\05` = **0**. (O desenho em 24 px segue «8 dentes + furo» — é o que a ficha C68 descreve, `:8313`/README:90; o achado era o piso de 20 px.) |
| **REV19-07 · Polimento** — «6 estados» em `ux\05:8554` e README:90 | **CORRIGIDO** | `ux\05:8559`: «C66 botão de topo só-ícone (44×44, glifo 24, **5 estados + desabilitado inexistente**)»; `ux\05-design-system\README.md:90`: idem. `grep '6 estados\|6 estado'` em `ux\05-design-system` = **0**. |
| **REV19-08 · Polimento** — aritmética 88≠90 / 59≠64 nas parcelas | **CORRIGIDO** | `ux\05:8547`: «… + 11 de Sua conta e membros — M2, C59–C65 **+ 2 da barra de topo: C66 hover e destino atual em hover**» → 53+7+8+7+2+11+**2** = **90** ✓; `ux\05:8549`: «… + 11 de Sua conta e membros (M2) … **+ 5 do topo: ← Campanhas 44, tema 44×44, Ajuda 44×44, ⚙ Configurações 44×44 e «< Mesa» 69×44**» → 18+5+8+11+6+11+**5** = **64** ✓; o mesmo em `README.md:25-26`. Medição viva (`window.__medicao`): **90 × 2** pares (0 falhas; min texto 4,68/4,65; UI 3,17/3,27) e **64 × 2** alvos (0 falhas; min lado 44). |
| **REV19-09 · Polimento** — anatomia do C42 ainda com `ms-cab__ajuda`/`ms-cab__secao` e «⚙ Campanha» | **CORRIGIDO** | `ux\05:6441-6452`: amostra com `.app-cab__acoes` + 3 `.ms-topo-btn` + `a.voltar-link.voltar-mesa` + `.ms-subabas`, sem `ms-cab__ajuda`/`ms-cab__secao`; ARIA `:6459`, foco `:6463`, alvos `:6465`, classes `:6468`; comentário CSS `:1665` reescrito. Medição DOM: `.ms-cab__ajuda` = **0** elementos, `.ms-cab__secao` = **0**; anatomia contém `app-cab__acoes` e `voltar-mesa`; `grep` só acha as regras CSS (`:1681,1683,1684,1864`). |
| **REV19-10 · Polimento** — DEL-02 sem `aria-current` no `?` | **CORRIGIDO** | `ux\06:4021` (registro `del02`): `topAtual: 'ajuda'`. Medição DOM do `#t-del02`: `[aria-label="Ajuda"]` → `aria-current="page"`; `[aria-label="Configurações da campanha"]` → sem `aria-current` (`null`). |
| **REV19-11 · Polimento** — «⚙ Campanha» como nome em `ux\03:474,579` (e prosa) | **CORRIGIDO** | `ux\03:474` → «**⚙ Configurações** | Membros · Convites · Ajustes…»; `ux\03:579` → «**Jogador abre ⚙ Configurações**…»; prosa alinhada em `ux\03:108,214,246`, `ux\08:83,168,806`, `ux\06:1493`, `ux\05:6373,6450,1665`. `grep '⚙ Campanha'` nos 7 artefatos = **0**. |
| **REV19-12 · Polimento** — «Rever apontamentos» do protótipo religava `campanha` (inexistente) | **CORRIGIDO** | `ux\07:10055-10062`: `origemBruta === 'campanha' ? 'mesa' : origemBruta` + nome «Mesa» no toast (mesma normalização de `viewAjuda`). **Medição própria do fluxo:** `#/c/cr/mesa` (h1 «Mesa — Crônicas do Vale») → ⚙ → `#/c/cr/campanha` (h1 «Membros») → `?` → `#/c/cr/ajuda` (`aria-current="page"` no `?`) → botão «Rever apontamento da aba **Mesa** (dispensado)» → clique → `localStorage['mestral.ajuda.v1.u-gm']` `{"apontamentos":{"mesa":true}}` → **`{"apontamentos":{}}`** e toast «Apontamento religado para a aba **Mesa**. Volte até ela para ver.» |

---

## 3 · Escopo, não-regressão e contagens de controle

- **Fronteira dos commits:** `git show --name-status ffe2773` = **8 arquivos** (1 A: `evidencia\pos-fase-b\fixib3-r17.md`; 7 M: `ux\03`, `ux\04\index.html`, `ux\05\index.html`, `ux\05\README.md`, `ux\06\index.html`, `ux\07\index.html`, `ux\08`); `4bea404` = **1 arquivo** (`evidencia\pos-fase-b\fixib3-r17.md`, +11). Nada em `app\web\`, `app\e2e\`, `ux\24`, `ux\25`, `decisoes\` ou `web\` do original.
- **HEAD:** `4bea404` == `origin/main` (sem push pendente no início); worktree com 4 modificados de outro card (FIX-IB5/IB4 — listados no cabeçalho), não incluídos no meu commit.
- **Contagens de controle (repetidas por este R17b no HEAD):**
  - **DS (1440×1000):** `window.__medicao` — **124** tokens · **69** componentes · **90 × 2** pares (**0 falhas**; min texto 4,68 escuro / 4,65 claro; min UI 3,17 / 3,27) · **64 × 2** alvos (**0 falhas**, min lado **44**); **25 `<symbol>`**, **0 fora do `<svg>`**; **259 `<use>`** (249 visíveis, 10 em ancestral oculto) → **0 com `getBBox().width === 0`**; **0 `<p>undefined</p>`** (e 0 «undefined» no `body.innerText`); **0 overflow** (1440 e 360); **0 erro de console/pageerror**.
  - **Wireframes (1440):** **95** `.screen` · **190** `.wf` · **0 `<p>undefined</p>`** · **0 `[aria-label="Campanha"]`** no DOM · CM-04 com «Configurações da campanha» · **0 overflow** · 0 erro de console.
  - **Mockups (1440 e 360):** **116** telas · **232** quadros (**44 claros, 188 escuros**; 222 com botão de tema, 10 sem) · **1506 `<use>`** (1157 visíveis, 349 ocultos) → **0 vazios** · **0 `<p>undefined</p>`** (1440 e 360) · **0 overflow** (1440 e 360) · 0 erro de console.
  - **Protótipo (1280×720):** rota mesa — **0 `<p>undefined</p>`**, **31 `<use>`** (25 visíveis) → **0 vazios**, **0 overflow**, 0 erro de console; fluxo de `?`/`⚙`/«Rever apontamento» medido acima.
  - **Critérios (`ux\08`):** **343** IDs únicos `AC-001…AC-343` (0 faltando, 0 duplicados; 343 definições `- **AC-nnn — `); §2.1.6 **AC-311…AC-343 = TO-01…TO-33**: **33/33** títulos iguais (normalizado o ponto final), **33/33** prioridades iguais, **16 P0 / 17 P1**, 0 erros; cada AC cita o `TO-nn` correspondente.
- **O que o R17 já aprovava e não foi reaberto:** os 5 `<symbol>` do topo dentro do `<svg>`, `.ms-topo-btn` 44×44/glifo 24, ordem tema → `?` → ⚙, `aria-current` por pathname, «< Mesa» 69×44 `static` acima das sub-abas/kicker, AC-311…343 íntegros, DS 124/69/90×2/64×2.

---

## 4 · Pages

`curl` + `sha256` contra o Git Pages no HEAD `4bea404` — **5/5 HTTP 200 e hash == `git show HEAD:<path>`**:

| URL | HTTP | sha256 do corpo | `HEAD:<path>` |
|---|---|---|---|
| `…/ux/04-wireframes/` | 200 | `8da62f7c9f5821ad…` | igual (`8da62f7c9f5821adcdda553252466943460e3032a61de7cb884eb60120a5fe93`) |
| `…/ux/05-design-system/` | 200 | `8aa0576f10ae338c…` | igual (`8aa0576f10ae338c6e6ff22030e3d9804d8487a9a5c452837803a750e69d8dad`) |
| `…/ux/06-mockups/` | 200 | `a5d7520a59728a1b…` | igual (`a5d7520a59728a1bc059709e2931f3123f7a249bcd7dcdee69c85d98567b90fa`) |
| `…/ux/07-prototipo/` | 200 | `ef3245a4a1ed7016…` | igual (`ef3245a4a1ed70164bd88b4f46ca71b7a81d0f2e4ba7f693ba68a238f0434299`) |
| hub `/` | 200 | `92031ecba7fc9511…` | igual (`92031ecba7fc9511382a431984c3ba34f68caed559d0374c10ce5ec4b94b7a50`) |

---

## 5 · O que não foi verificado

- **Visão por imagem:** `vision_analyze` segue indisponível (429) — nenhum PNG/print foi olhado a olho; o veredito apoia-se em DOM/geometria/`getComputedStyle` no Chromium.
- **Alternadores dos 232 quadros:** medi o estado inicial de todos os 222 com botão (rótulo/título/glifo) e cliquei só o `#q-m3-360` (claro → escuro); os outros 221 alternadores usam o mesmo handler (`:5263-5275`).
- **360 nos mockups/wireframes/protótipo:** nos mockups só conferi `undefined`/overflow em 360; wireframes só 1440; protótipo só 1280 (o hover e o fluxo). Não re-medi geometria/alvos em 360 (coberta pelo R17/IB3).
- **Protótipo — 49 rotas:** não percorri todas; medi mesa → Membros → Ajuda (M) e a rota `/campanhas` (só o carregamento).
- **Leitor de tela real (NVDA/VoiceOver/TalkBack), Safari/iOS, Firefox, alto contraste, zoom 200 %, MED-5S/TO-02:** seguem `[NV]`, como o pacote declara.
- **App real com backend (IB4) e o trabalho em paralelo no worktree (FIX-IB5):** fora do objeto; não lidos.
- **`web\` do original:** não lido (proibido pelo card).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R17-IB3-topo-artefatos.md
 -> Revisão R17 que abriu REV19-01…12 (achado e correção mínima)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixib3-r17.md
 -> Evidência do FIX-IB3: mapa REV19 → status, arquivos, medições, publicação
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md:609,626,690,871,879
 -> AC-332/AC-343/P-79 (proibições) e AC-097/P-77 corrigidos (REV19-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md:108,214,246,370,458,474,579,925
 -> literal «Configurações da campanha» e nome «⚙ Configurações» (REV19-01/11)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html:5461
 -> CM-04 com «Configurações da campanha» (REV19-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html:1665,6413,6441-6468,8187,8325,8344,8547,8549,8559
 -> C42 palco claro/anatomia (REV19-03/09), proibição (REV19-01), C68 (REV19-06), aritmética (REV19-08), 5 estados (REV19-07)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\README.md:25-26,90
 -> aritmética 90/64 e «5 estados + desabilitado inexistente»
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html:2183,2276-2290,4021,5231,5270
 -> frase dos 2 controles (REV19-05), ROTULO_TEMA/aplicarRotuloTema (REV19-02), DEL-02 topAtual (REV19-10)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html:1228,10055-10062
 -> hover 0,3,0 (REV19-04) e normalização da origem em rever-apontamentos (REV19-12)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\css\extensoes-topo.css:56
 -> .app-cab .app-cab__voltar:hover (referência do FIX-IB2)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> TO-01…TO-33 (conferidos contra AC-311…AC-343)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r17b-medir.mjs · r17b-medir2.mjs · r17b-acs.py
 -> scripts próprios da conferência (Playwright + parse dos AC/TO)
```
