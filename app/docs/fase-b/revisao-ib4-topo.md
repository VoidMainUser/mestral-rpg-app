# R18 · Revisão do IB4 — ícones do topo no app, tema global, «< Mesa» e e2e

- **Card:** R18 (`t_679b764a`; DESTINO `app\docs\fase-b\revisao-ib4-topo.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `b81b2d52e80481a27eecaf9300b51dc64a14a5fe` — «feat(web): icones do topo, tema global e < Mesa nas configuracoes», filho de `183c5b2` (R16b). É o HEAD no início da revisão; **a `main` andou durante o card** (PT-2: `c441e3f` «feat(web): overlay pt-BR no catalogo» + `1a894ce` «docs(review): revisao da fase 1 da traducao PT-BR», por cima de `b81b2d5`, e mais alterações não commitadas em `app\server\catalog\pt-BR\*`, `app\server\src\*`, `app\package.json`, `.github\workflows\ci.yml`). Nada disso é objeto desta revisão: o veredito vale para o diff `183c5b2..b81b2d5`.
- **Objeto:** diff `183c5b2..b81b2d5` — 10 arquivos, **856+/42−**: `app\web\index.html` (+5/−4), `app\web\src\styles\topo.css` (+77, novo), `app\web\src\theme.js` (+18), `app\web\src\components\Shells.jsx` (+75/−25), `app\web\src\screens\Ajuda.jsx` (+13/−8), `app\web\src\screens\Campanha.jsx` (+20/−5), `app\web\test\ib4-topo.test.jsx` (+307, novo), `app\e2e\tests\17-icones-topo.spec.mjs` (+218, novo), `app\e2e\package.json` (+1), `evidencia\pos-fase-b\ib4-icones-web.md` (+122, novo). **Nada** em `app\server\`, `ux\`, `decisoes\` ou `web\` do original.
- **Método:** leitura de `ib4-icones-web.md`, do diff e do estado de `app\web`/`app\e2e` no HEAD, de `ux\24` (IB1 pós-FIX-IB1: `02-taxonomia…`, `04-fluxos…`, `06-criterios-aceite-to.md`, `07-deltas-ux03-04-08-app-web.md`), de `ux\25` (IB2 pós-FIX-IB2: `02-botao-e-barra-topo.md`, `sprite-topo.svg`, `extensoes-topo.css`), de `ux\05`/`ux\08` pós-FIX-IB3 e de R14b/R15b/R16b/R17b; **diff de sprite e de CSS por script** (parse/byte a byte); **grep** de usos de sol/init. **Suítes rodadas de verdade** (números em §4) e **medição própria em Chromium** (Playwright de `app\e2e`, 2 projetos 1280×720 e 360×800, 2 temas): 8 testes temporários × 2 projetos (16/16, 1,4 min) + 1 sonda × 2 (2/2, 11,1 s) — 3 botões/geometria/`aria-current`, tema em **18 quadros de tela** da campanha + **18 quadros fora** (conta/campanhas/legais/landing/auth/convite/404), «< Mesa» (geometria, sticky, rolagem, foco do `h1`), Tab/anel de foco, contraste WCAG recomputado dos estilos computados, `prefers-reduced-motion`, rolagem de `/conta`, **pixels** dos 4 glifos renderizados nos 44×44 (componentes conexos/furo) e sprite por canvas. Nada corrigido no produto; `web\` do original não lido.
- **Concorrência (registrada):** PT-2 rodou e2e/suítes em `app\web` **ao mesmo tempo** e reescreveu `app\e2e\.e2e-state.json` no meio da minha 1ª corrida (21:19). Para não medir arquivos de terceiros, **as suítes e a medição rodaram em cópia isolada do `b81b2d5`** (`git -c core.autocrlf=false archive b81b2d5 app` → `scratch\r18-work2`, `node_modules` por junção); a cópia só é usada para rodar, o `arquivo:linha` é sempre o do repo no HEAD.

---

## 1 · Veredito do IB4: **AJUSTES**

**0 Bloqueadores · 1 Atrito · 2 Polimentos.**

O IB4 entrega **o contrato do IB1 no app**: o sprite do topo é **byte-idêntico** ao do IB2 (`#i-engrenagem` nova: 1 peça conexa com furo central; `#i-sol` disco + raios separados; `#i-lua` crescente; `#i-ajuda` anel + `?`), não existe mais sol no lugar do ⚙ (`grep` em `app\web\src`: `#i-sol` só no botão de tema e no segmented «Claro»; 0 `aria-label="Campanha"`), o botão de tema funciona em **todas** as telas medidas (18 quadros da campanha + 18 fora, 2 temas), o topo da campanha tem **3 botões** tema → Ajuda → ⚙ com 44×44, respiro 8, 0 overflow e alvos/ordem de Tab exatamente como o IB2 mediu (x 204/256/308 e 1116/1168/1220; título 140 px em 360), o `aria-current` vem do **pathname** (⚙ em `/campanha`, `/convites`, `/ajustes`; `?` em `/ajuda`; nunca o ⚙ na Ajuda), o papel some enquanto desconhecido, o «< Mesa» é o primeiro item do `<main>` (69×44, `position: static`, rola para fora, sub-abas ficam sticky e o foco do `h1` cai abaixo da faixa com `scroll-margin-top` 53 px), a Ajuda normaliza `origem='campanha'` para «Mesa» → `/c/:id/mesa` e os dois controles de tema ficam sincronizados nos dois sentidos. `/conta` segue rolando (1019/664→355 e 1003/744→259, idênticos ao R16b) e o skip-link foca `#conteudo` com anel visível.

O que falta para fechar é **um item explícito do foco de testes** (REV20-01: o e2e novo não exercita o tema em `/conta` nem no shell público — só `/entrar` pelo 08 antigo) e dois polimentos (seletor morto no `topo.css`; referência de linha pré-IB4 na evidência). Nenhum é falha de produto: medi `/conta` e `/campanhas` em Chromium nos 2 viewports × 2 temas e estão corretas.

---

## 2 · Achados `REV20-xx`

### REV20-01 · Atrito · dono: frontend (e2e)
**O que falta:** o card pede que o e2e novo/atualizado cubra «tema em campanha+mesa+conta». O `app\e2e\tests\17-icones-topo.spec.mjs` cobre **mesa** (teste 1: 3 botões, troca/grava/reload; teste 3: tema no shell do jogador) e **campanha** (teste 3 troca o tema já em `/c/:id/campanha`, depois do ⚙), mas **nenhum e2e troca o tema em `/conta` nem no shell público**:
- `grep "tema\|data-tema\|data-btn-tema\|pub-tema"` em `app\e2e\tests\12-conta-membros-sessao-og.spec.mjs` = **0** linhas; o 12 passa, mas **não exercita o tema** em `/conta`;
- o único e2e de tema em `AuthShell`/`PublicShell` é o antigo `08-beta-q2.spec.mjs:312-322`, em `/entrar` (`getByRole('button', {name: /Mudar para o tema claro/})` → `data-tema=claro` → volta);
- a evidência lê como cobertura onde não é: `ib4-icones-web.md:57` (linha TO-07) diz «e2e 08 (tema em `/entrar`) e 12 (`/conta`) passam».
**Por que atrito:** o risco de produto é baixo (é o mesmo `BotaoTema` de `Shells.jsx:44-62`; eu medi `/conta` e `/campanhas` nos 2 viewports × 2 temas: 1 botão 44×44, alterna/grava/`meta`/`aria-label`/`title`/ícone, 0 `Ajuda`/0 `Configurações da campanha`, 0 overflow), mas `/conta` é justamente a tela que passou pelo FIX-IB5 (rolagem) e onde o botão mudou de `.ms-btn--icone` (20 px) para `.ms-topo-btn` (glifo 24) — e o item «tema em conta» do foco de testes fica sem asserção nenhuma.
**Correção mínima:** acrescentar ao `17-icones-topo.spec.mjs` um teste de shell fora da campanha (roda nos 2 projetos sem conta nova): em `/conta` e em `/campanhas` (gm) conferir `header button[data-btn-tema]` = 1, rect 44×44, `aria-label="Mudar para o tema claro"`, `title="Tema escuro — toque para claro"`, `use[href="#i-lua"]`, `0` `[aria-label="Ajuda"]` e `0` `[aria-label="Configurações da campanha"]`; clicar → `html[data-tema="claro"]`, `localStorage['mestral.tema']="claro"`, `aria-label="Mudar para o tema escuro"`, `use[href="#i-sol"]`, `title="Tema claro — toque para escuro"`; clicar de volta → escuro; `overflow ≤ 1`. (Opcional, no mesmo passe: no teste 2 conferir `aria-current="page"` do ⚙ também em `/c/:id/campanha/convites` e `/c/:id/campanha/ajustes` — hoje só a unidade cobre esses dois.)

### REV20-02 · Polimento · dono: frontend (CSS)
**Onde:** `app\web\src\styles\topo.css:76-77`.
```
.pub-cab .pub-tema, .ms-auth-topo .pub-tema{ margin-left: 0; }
.ms-auth-topo .pub-tema{ margin-left: auto; }
```
O ramo `.ms-auth-topo .pub-tema` da linha 76 é **morto**: a linha 77 (mesma especificidade, depois) o sobrescreve com `margin-left: auto`. Não muda pixels (medido `margin-left: 0px` nos 3 botões do `.app-cab__acoes` — o `margin: 0` de `.ms-topo-btn`, topo.css:21, vence `.pub-tema`, app.css:469 — e no `ms-auth-topo` o botão fica em x 300/1220 com `auto`).
**Correção mínima:** `.pub-cab .pub-tema{ margin-left: 0; }` (linha 76) e `.ms-auth-topo .pub-tema{ margin-left: auto; }` (linha 77).

### REV20-03 · Polimento · dono: frontend (evidência)
**Onde:** `evidencia\pos-fase-b\ib4-icones-web.md:17` — «`title` = literal única de `Shells.jsx:25`». Depois do IB4 a literal está em **`Shells.jsx:55`** (`Shells.jsx:25` é hoje o `AnuncioTema`); `:25` é a linha do IB1 (baseline `6181950`), não a do HEAD. É a única referência de linha no arquivo que não confere com o HEAD (conferi `index.html:41,63,64,70,71`; `theme.js:28-48`; `Shells.jsx:222,225-227,239-257`; `Ajuda.jsx:19-30,53,61-65`; `Campanha.jsx:38-42` e os 8 retornos).
**Correção mínima:** trocar por «literal do IB1, hoje em `Shells.jsx:55`» (ou citar `:55`).

---

## 3 · Foco — medições próprias (Chromium, 360×800 e 1280×720, 2 temas)

### 3.1 · Ícones (TO-01/03/04/05/22)

- **Sprite:** parse próprio dos 5 `<symbol>` de `app\web\index.html:62-64,70-71` × `ux\25-barra-topo-icones-ui\03-dossiers\sprite-topo.svg` → **5/5 idênticos byte a byte** (engrenagem, sol, lua, ajuda, seta). `app\web\index.html` tem 35 `<symbol>` no total.
- **Renderizado (bbox do `<use>`; glifo de 24 px dentro do alvo de 44):** lua **15,98×15,98** · `?` **18,8×18,8** · ⚙ **20,31×20,31** · seta do ← 5×10. **> 0 em todos** (nenhum `<use>` vazio).
- **Pixels (screenshot do botão 44×45, tinta = Δ>60 do fundo; componentes conexos por flood fill):**

| glifo | tinta (px) | componentes | centro | leitura |
|---|---|---|---|---|
| ⚙ `#i-engrenagem` | 254 | **1** | **fundo (furo)** | coroa de dentes + furo, peça única — não é «círculo + raios» |
| ☀ `#i-sol` (tema claro) | 334 | **10** | tinta (disco) | disco cheio (188 px) + raios separados (~10–11 px cada) |
| ☾ `#i-lua` (tema escuro) | 82 | 1 | fundo | crescente |
| `?` `#i-ajuda` | 180 | 2 | fundo | anel (128) + `?` (52) |

  O mesmo teste no canvas sobre o `innerHTML` do `<symbol>` (96×96) dá engrenagem 1 componente com centro vazio e sol 1 componente cheio com centro tinta — consistente.
- **Sem sol como ⚙:** `grep "sol"` em `app\web\src` = só `Shells.jsx:57` (`<Icon n={claro ? 'sol' : 'lua'} s={24}>` no BotaoTema) e `Ajuda.jsx:63` (segmented «Claro»); `#i-engrenagem` só em `Shells.jsx:255`; `aria-label="Campanha"` em `app\web\src` = **0**; `use` do ⚙ = `#i-engrenagem` e do `?` = `#i-ajuda` em todas as telas medidas.

### 3.2 · Tema global (TO-03/04/07/12/13/14/15/16)

Botão no header de **todas** as telas medidas (1 por tela), 44×44:

| grupo | quadros | botão de tema | `?`/⚙ | alterna |
|---|---|---|---|---|
| campanha, mestre (mesa, ficha, combate, caderno, biblioteca, campanha, convites, ajustes, ajuda) | 9 × 2 viewports × 2 temas | x **204** / **1116** (44×44) | sim | ✓ |
| campanha, jogador (mesa → ⚙ Membros) | 2 viewports | x **204** / **1116** | sim | ✓ |
| `/conta`, `/campanhas`, `/privacidade`, `/termos` (gm) | 4 × 2 viewports | x **300** (360) / **1220** (1280), 44×44 | **0 / 0** | ✓ |
| `/`, `/entrar`, `/criar-conta`, `/convite/conv-invalido-xyz`, rota inexistente (404) (anônimo) | 5 × 2 viewports | x **300** / **1220**, 44×44 | **0 / 0** | ✓ |

- **Em cada um dos 18 quadros da campanha**, clicar o botão: `html[data-tema]` = `claro`, `localStorage['mestral.tema']` = `claro`, `meta[theme-color]` = `#ece3d0`, `aria-label` «Mudar para o tema escuro», `title` «Tema claro — toque para escuro», `use` = `#i-sol` (era `#i-lua`), **sem `aria-pressed`**, `pathname` igual (sem navegação), `overflow` = 0 depois da troca, anúncio «Tema claro ativado — vale só neste aparelho.» (o mesmo vale, invertido, na volta). Antes: «Mudar para o tema claro» / «Tema escuro — toque para claro» / `#i-lua`.
- **Fora:** o mesmo toggle em `/conta`, `/campanhas`, `/privacidade`, `/termos`, `/`, `/entrar`, `/criar-conta`, convite inválido e 404 — 18/18 ✓, com `?`/⚙ ausentes. `/campanhas` mantém marca (97×44), avatar «Sua conta» (44×44, x 248/1168) e tema (300/1220).
- **Sem «tema só em Sua conta»:** `/entrar` (anônimo) e a landing têm o botão; `/conta` idem.
- **Sync Ajuda (sonda própria, 2 projetos):** inicial escuro → segmented `aria-pressed` escuro=true/claro=false, `#tema-status` «Escuro selecionado (padrão) — vale só neste aparelho.», topo «Mudar para o tema claro». Topo → claro: segmented migra (claro=true), `#tema-status` «Claro selecionado — vale só neste aparelho.», topo «Mudar para o tema escuro», anúncio «Tema claro ativado…». Segmented «Escuro» → topo «Mudar para o tema claro», ícone `#i-lua`, status «Escuro selecionado (padrão)…», anúncio «Tema escuro ativado (padrão) — vale só neste aparelho.». **Nos dois sentidos, no mesmo instante** (TO-14).
- **`prefers-reduced-motion`:** com `emulateMedia({reducedMotion:'reduce'})` a `transition-duration` do botão cai para ≈0 (1e-05 s; 0,12 s no estado normal).

### 3.3 · «< Mesa» (TO-17/18/19/20)

| | 360×800 | 1280×720 |
|---|---|---|
| alvo | **69×44**, `position: static` | 69×44, static |
| primeiro filho de `main#conteudo .app-col` | ✓ (`a[aria-label="Voltar para a Mesa"]`, texto «Mesa») | ✓ |
| `href` / rótulo | `/c/<cid>/mesa` / «Voltar para a Mesa» | idem |
| acima da tablist (y) | 68 vs **124** | 125 vs **181** |
| rolar 260 px | sai de vista (top **−192**), sub-abas ficam em **68** (= topo do scroller + 12) | sai de vista (top **−93**), sub-abas em **105** (= topo) |
| foco do `h1` depois de rolar | h1 203/211 > fundo das sub-abas 168 | h1 260/268 > 225 (`scroll-margin-top: 53px`) |

- Em **Membros (M), Convites, Ajustes** (Convites/Ajustes com carregando/erro/offline cobertos pela unidade) — os 3 com o mesmo resultado nos 2 viewports.
- **Jogador:** Membros sem tablist (`tablists: 0`), primeiro item = «Mesa» 69×44 → `/c/<cid>/mesa` ✓.
- **Ausência:** 0 `.voltar-mesa` e 0 `aria-label="Voltar para a Mesa"` em Mesa, Ficha, Combate, Caderno, Biblioteca e Ajuda (na Ajuda o `VoltarLink` é o da aba de origem — ex.: «Voltar para Biblioteca»).
- **Ajuda vinda do ⚙:** `voltar` com `href=/c/<cid>/mesa`, `aria-label="Voltar para a Mesa"`, texto «Mesa» (e2e 17 teste 2 ✓); origem `ficha` → `aria-label="Voltar para Ficha"` (unidade ✓).

### 3.4 · Topo com 3 botões (TO-06/08/09/10/11/21/22/23)

| | 360×800 | 1280×720 |
|---|---|---|
| `.app-cab` | 360×56 | 1280×56 |
| ← Campanhas | x 8, **44×44** | x 16, 126×44 |
| Tema | x **204**, 44×44 | x **1116**, 44×44 |
| `?` Ajuda | x **256**, 44×44 | x **1168**, 44×44 |
| ⚙ Configurações | x **308**, 44×44 | x **1220**, 44×44 |
| respiro entre os 3 | 8 / 8 | 8 / 8 |
| `.app-cab__t` (título) | **140 px** (idêntico ao IB2) | 953,7 |
| `.app-cab__acoes` | 148 | 148 |
| overflow horizontal | **0** (9 telas × 2 temas) | **0** |

- Ordem DOM/visual = `← Campanhas → tema → Ajuda → Configurações da campanha`; `aria-label` exatos («Mudar para o tema claro/escuro», «Ajuda», «Configurações da campanha», «Voltar para Campanhas»); `title` só no tema; nenhum `aria-pressed`; nenhum 4º botão; 5 abas/dock intactos.
- **`aria-current` por pathname:** ⚙ `page` em `/campanha`, `/campanha/convites`, `/campanha/ajustes`; `?` `page` em `/ajuda`; `null` nas 5 abas; na Ajuda o ⚙ **não** é atual (mesmo vindo do ⚙). Medido nos 18 quadros da campanha.
- **Papel:** «Mestre»/«Jogador» quando conhecido; `<small>` ausente no carregamento (unidade); e2e espera virar «Jogador» no shell do jogador.
- **Tab (campanha, 2 temas):** `Pular para o conteúdo` → `← Campanhas` → `tema` → `Ajuda` → `⚙` → (1280) abas do topo (Mesa, Ficha, Combate…) / (360) `Voltar para a Mesa` → tab «Membros» (tablist, 1 Tab) → conteúdo. **Anel em todas as paradas:** `outline 2px solid` `--cor-foco` (`rgb(155,212,255)` escuro / `rgb(31,95,153)` claro), `offset 2px` — inclusive nos 3 botões do topo.
- **Contraste AA (recomputado por mim dos estilos computados, WCAG 2.x):** escuro ícone/texto **8,85** (3 botões e ← Campanhas), estado atual **9,32** (`--cor-primaria` sobre `--cor-primaria-suave`), hover **13,01**; claro **9,77**, atual **5,99**, hover **17,14**. Todos ≥ 4,5 (texto) e ≥ 3 (UI). O estado atual não é só cor: fundo + borda + barra `::after` 16×3 (topo.css:35-42).
- **Sem hover-only:** o hover real (medido) só muda fundo/borda; teclado e toque funcionam sem ele.
- **Jogador:** barra idêntica; ⚙ → Membros sem sub-abas (DM-02); «< Mesa» presente; tema alterna e volta à Mesa (e2e 17 teste 3 + medição própria).

### 3.5 · Rolagem (IB5) e skip-link

- `/conta` (gm): scroller `.ms-auth__principal`, `scrollHeight/clientHeight` **1019/664 → scrollTop 355** (360) e **1003/744 → 259** (1280); último bloco dentro (`bottom ≤ innerHeight`), `window.scrollY = 0`, overflow 0 — **idêntico ao R16b**; o botão de tema novo (44×44, x 300/1220) não mudou a rolagem.
- `main#conteudo` existe nas 3 telas de shell; `id="conteudo"` + skip-link com `href="#conteudo"` em todos os quadros.
- **Skip-link na campanha:** Tab 1 = «Pular para o conteúdo» → Enter deixa `activeElement = main#conteudo` com `outline solid 2px rgb(155,212,255)` (offset −3 px) — foco visível.
- `16-rolagem` 8/8 na suíte completa (§4). `App.jsx`/`auth.css`/`mesa-*` não tocados pelo diff.

### 3.6 · Testes (TO-01…TO-33)

- **Unidade `app\web\test\ib4-topo.test.jsx`:** 16 `it(` em 5 `describe` — sprite/CSS, `assinarTema`, `BotaoTema`, `PublicShell`, 3 botões/labels/ordem, `aria-current` por pathname **com o caso `aba='campanha'` na Ajuda**, papel omitido, «< Mesa» (M/J/carregando/erro/offline e ausência nas 5 abas), `VoltarLink`, Ajuda (campanha→`/mesa`, ficha→`/ficha`, sync topo↔segmented). **Reprovam o defeito real** (engrenagem antiga, `aria-label="Campanha"`, `aria-current` por `aba`, `origem='campanha'`→`/campanha`, ausência do botão de tema).
- **e2e `17-icones-topo.spec.mjs`:** 4 testes × 2 projetos = **8**: (1) mestre Mesa — 3 botões/ordem/labels/44×44/gaps 8/0 overflow/truncamento 80+/sem «Campanha»/glifos bbox > 0/tema alterna, grava, `meta`, anúncio, reload persiste e volta; (2) mestre configurações — ⚙ atual, «< Mesa» primeiro/acima/não sticky/`href`/clique volta; Ajuda do ⚙ — `?` atual, ⚙ não atual, `VoltarLink` «Mesa» → `/mesa`; (3) jogador — barra idêntica, papel «Jogador», ⚙ → Membros sem sub-abas, «< Mesa», tema, volta; (4) sprite — engrenagem dentes+furo sem raios × sol disco+raios × lua × `?`, `use` corretos.
- **Lacuna (REV20-01):** tema em `/conta` e no shell público sem e2e; `/convites` e `/ajustes` com ⚙ atual só na unidade.

---

## 4 · Testes e números (rodados de verdade)

| Suíte | Onde / comando | Resultado |
|---|---|---|
| Web (Vitest/jsdom) | `cd app\web && npm test` (workspace, 21:14, antes do PT-2 escrever) | **20 arquivos · 207/207** (6,71 s) |
| Web (cópia limpa de `b81b2d5`) | `cd scratch\r18-work\app\web && npm test` | **20 arquivos · 207/207** (5,55 s) |
| Build (cópia LF) | `npm run build` via global-setup do e2e | ok (`web\dist` gerado) |
| E2E `17-icones-topo` | dentro da suíte completa (2 projetos) | **8/8** (4 × 2) — nenhuma falha em 17 |
| E2E suíte completa (cópia LF de `b81b2d5`) | `cd scratch\r18-work2\app\e2e && E2E_SKIP_BUILD=1 npm test` | ****156 passed (14,6 min)** — 0 falhas, 0 retries/flaky; inclui `16-rolagem` 8/8 e `17-icones-topo` 8/8 (IB5ROLO `ok:false` = 0)** |
| E2E suíte completa (1ª corrida, cópia CRLF, com PT-2 junto) | `cd scratch\r18-work\app\e2e && npm test` | 150 passed / 4 failed em 18,1 min — **artefato da minha cópia** (ver abaixo) |
| Re-rodada dos 4 que falharam (cópia LF) | `npx playwright test tests/07… tests/08… -g "catálogo busca Goblin\|BETA-J4-01"` | **4 passed (20,9 s)** |
| Medição própria (8 testes × 2 projetos) | `zz-r18-medicao.spec.mjs` (temporário, apagado) | **16 passed (1,4 min)** |
| Sonda própria (skip-link/Ajuda sync × 2) | `zz-r18-sonda2.spec.mjs` (temporário, apagado) | **2 passed (11,1 s)** |

- **As 4 falhas da 1ª corrida não são do IB4:** `tests\07-biblioteca-tema-offline.spec.mjs:6` e `tests\08-beta-q2.spec.mjs:258` (busca «goblin» no catálogo) falharam com «Catálogo indisponível agora» (HTTP 503 → `CATALOG_UNAVAILABLE`, `app\server\src\catalog.js:134`). Causa: a minha 1ª cópia foi extraída com `core.autocrlf=true` → `srd-5.2.1.json` e `manifest.json` com CRLF (1,966,534 e 3,840 bytes vs 1,966,533 e 3,707 do repo) → **hash do snapshot não confere**. Re-extraída com `git -c core.autocrlf=false archive` (arquivos byte-idênticos ao repo) e os 4 testes **passam em 20,9 s**. O mesmo tipo de falha (timeout) já tinha aparecido 2× na 1ª corrida enquanto o PT-2 rodava a suíte dele no workspace.
- **Números declarados pela evidência que conferi:** web 20/207 ✓; 17 = 8 passed ✓; medições do `IB4TOPO` ✓ (x 204/256/308 · 1116/1168/1220; gaps 8/8; glifos 16/19/20; cab 360×56 e 1280×56; overflow 0); 10 arquivos no commit ✓ (numstat acima).

---

## 5 · O que não verifiquei e observações residuais

- **Não verifiquei:** leitor de tela real (TO-24 → `[NV]`; a região viva foi medida por DOM: `aria-live="polite"`, `aria-atomic="true"`, vazia no carregamento e com a frase certa na troca), MED-5S (TO-02 → `[NV]`), Safari/iOS/Android, alto contraste, zoom 200%, `localStorage` bloqueado em navegador real (TO-16 — coberto pelo `try/catch` de `theme.js:42` e pelo teste unitário de `assinarTema`/`BotaoTema`, não por bloqueio real).
- **A suíte completa não rodou no workspace**: PT-2 rodou e2e/suítes no mesmo `app\web` e trocou o `.e2e-state.json` no meio da minha corrida; a `main` também avançou (`c441e3f`, `1a894ce`) e há alterações não commitadas do PT-2 em `app\server\*`, `app\package.json` e `.github\workflows\ci.yml`. Os números de §4 são de **cópia isolada do `b81b2d5`** (mesmo `node_modules` por junção).
- **Obs. 1 (spec, não reabre):** TO-20 manda procurar `aria-label="Voltar para a Mesa"` na Ajuda esperando 0 ocorrências, mas TO-19 exige exatamente esse `aria-label` no `VoltarLink` da Ajuda quando `origem='campanha'` (`ux\24\…\06-criterios-aceite-to.md:51-52`). O IB4 segue o TO-19 (correto); um teste literal do TO-20 nessa tela falharia. Fica para o IB6/ux ler «0 ocorrências de um «< Mesa» extra (`.voltar-mesa` / `MesaVoltar`)».
- **Obs. 2 (spec, não reabre):** na Ajuda, alternar o tema pelo botão do topo faz o `#tema-status` (`role="status"`) **e** o `AnuncioTema` (`aria-live="polite"`) mudarem na mesma troca — dois anúncios educados com frases diferentes («Claro selecionado…» e «Tema claro ativado…»). É consequência do sync exigido pelo TO-14 (o `#tema-status` tem de migrar junto); não é defeito do IB4.
- **Obs. 3 (pré-existente, fora do escopo):** o kicker da Ajuda (`Ajuda.jsx:54`) usa `camp.gm ? 'mestre' : 'jogador'` — enquanto `membros` não chega, um mestre lê «Ajuda · jogador» no conteúdo (o `<small>` do header já foi corrigido pelo IB4). O IB1 só trata do `<small>`.
- **Obs. 4:** `AnuncioTema` (`Shells.jsx:36-37`) usa `setTimeout(() => setMsg(texto), 20)` sem limpar no unmount/duas trocas rápidas — na prática é no-op; só registro.
- **Obs. 5:** `17-icones-topo.spec.mjs` não confere `aria-current` ausente na Mesa (a unidade confere, `ib4-topo.test.jsx:160-161`) nem o ⚙ atual em `/convites`/`/ajustes` (unidade confere) — incluído na correção sugerida de REV20-01.
- **Obs. 6:** a linha `17` do `ib4-icones-web.md` está tratada em REV20-03; os demais `arquivo:linha` da evidência conferem com o HEAD.

---

## 6 · HEAD, números e commits

- **HEAD revisado:** `b81b2d52e80481a27eecaf9300b51dc64a14a5fe` (`feat(web): icones do topo, tema global e < Mesa nas configuracoes`), pai `183c5b2` (R16b). A `main` seguiu para `1a894ce` (PT-2) durante o card — fora do objeto.
- **Números:** web **20/207**; e2e 17 **8/8**; suíte completa (cópia LF) **156/156 (14,6 min)**; medição própria **16/16** + sonda **2/2**; 18+18 quadros de tema; grep sol/`aria-label="Campanha"` = 0.
- **Commit desta revisão:** `docs(review): revisao do IB4 (topo no app)` — **local, sem push**.

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\ib4-icones-web.md
 -> evidência do IB4: :14 sprite, :17 title/Shells.jsx:25 (REV20-03), :57 TO-07 (o 12 passa, mas não exercita o tema)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\topo.css
 -> :19-46 C66; :53-58 C67; :65-71 C69; :76-77 C70 (REV20-02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\Shells.jsx
 -> :17-21 useTema; :25-40 AnuncioTema; :44-62 BotaoTema; :222 papel; :225-227 path/naAjuda/nasConfig; :239-257 3 botões; :289-295 VoltarLink
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Ajuda.jsx
 -> :19-30 origem normalizada; :53 VoltarLink; :54 kicker; :61-65 segmented
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Campanha.jsx
 -> :38-42 MesaVoltar; :219,222,236,549,552,698,707,754 os 8 retornos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\theme.js
 -> :28-32 assinarTema; :34-38 notificar; :40-48 definirTema
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\index.html
 -> :41 topo.css; :63 i-ajuda; :64 i-engrenagem; :70 i-sol; :71 i-lua
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\ib4-topo.test.jsx
 -> 16 testes (5 describe)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\17-icones-topo.spec.mjs
 -> 4 testes × 2 projetos; lacuna de /conta e shell público (REV20-01)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\08-beta-q2.spec.mjs
 -> :312-322 único e2e de tema em AuthShell (/entrar)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md
 -> :100-111 rótulos/aria-current; :125-149 «< Mesa»; :151-177 tema; :179-194 strings
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md
 -> TO-01…TO-33 (:22-75); TO-19 × TO-20 (:51-52, obs. 1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\25-barra-topo-icones-ui\03-dossiers\sprite-topo.svg
 -> 5 <symbol> idênticos aos de app\web\index.html
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\revisao-ib5b-rolagem.md
 -> :25 números de /conta reproduzidos (1019/664→355; 1003/744→259)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r18-medicao.jsonl
 -> medição própria (66 linhas: tela, fora, mesa-voltar, sem-mesa-voltar, teclado, jogador, contraste-rolagem, sprite, pixels)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\r18-sonda2.jsonl
 -> skip-link → #conteudo; Ajuda topo ↔ segmented
```
