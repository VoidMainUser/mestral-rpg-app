# R14b · Re-review curto do FIX-IB1 — confirmar REV16-01…06

- **Card:** R14b (`t_ab26e9b5`; DESTINO `ux\23-revisoes\R14b-IB1-fix.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `24d785dac632bd87be6c5e9f61c125f85476a665` — «docs(ux): ajustes da revisao R14 (IB1)», filho de `6181950` (R14). É o HEAD no início e no fim desta revisão, igual a `origin/main` (ff, sem push pendente).
- **Objeto do re-review:** diff `6181950..24d785d` — 11 arquivos, 126+/54−: 10 em `ux\24-barra-topo-icones\` (`00-index`, `01-summary\resumo-ux.md`, `02-taxonomia…`, `03-rolagem…`, `04-fluxos…`, `05-heuristicas…`, `06-criterios…`, `07-deltas…`, `08-handoff…`, `01-inventario…`) + `evidencia\pos-fase-b\fixib1-r14.md`. **Nada em `app\web\`, `ux\25…`, `ux\04…08`, `decisoes\` ou `web\` do original.**
- **Em paralelo (não revisado, não-commitado no workspace):** `app\web\src\components\Shells.jsx`, `auth.jsx`, `styles\auth.css`, `app\e2e\.gitignore` modificados e `app\e2e\tests\16-rolagem.spec.mjs`, `zz-probe.spec.mjs`, `app\web\test\rolagem.test.jsx`, `ux\25-barra-topo-icones-ui\` untracked — trabalho de IB2/IB4/IB5 em andamento; a conferência de `app\web` abaixo usa o baseline do commit `24d785d` (`git show`), nunca a árvore de trabalho.
- **Método:** leitura de `R14-IB1-topo-icones.md` (REV16-01…06), `evidencia\pos-fase-b\fixib1-r14.md`, diff `6181950..24d785d` e estados correntes dos 10 arquivos; cada afirmação de `arquivo:linha` reconferida em `app\web` no HEAD por `git show 24d785d:<path>`; contagens de controle por `grep`. **Nada corrigido** — só este arquivo.

---

## 1 · Veredito do FIX-IB1: **APROVADO**

**REV16-01…06 todos CORRIGIDOS (6/6), 0 abertos** (1 bloqueador, 2 atritos, 3 polimentos fechados).

O FIX-IB1 aplicou exatamente as correções mínimas pedidas pelo R14, sem redesenhar o que já estava aprovado: o destino do voltar da Ajuda vinda das configurações foi normalizado de verdade (`/c/:id/mesa`, não só o rótulo); o `aria-current` passou a derivar do `pathname` com regra executável (regex + `rotaAtualPath()`) e proibição explícita da prop `aba`; o esperado do «< Mesa» × sub-abas sticky ficou fechado nos 2 viewports com o valor a medir no IB2/IB4 (não presumir 0); o `title` do tema virou literal única (a de `Shells.jsx:25`); o TO-02/MED-5S ganhou dono nominal e `[NV]` até a rodada; e o TO-27 inclui `/conta` explicitamente com `tabIndex={-1}` em `#conteudo` e anel de foco no `h1` (hoje `outline:none`). As referências `arquivo:linha` citadas pelo fix conferem com o baseline `24d785d`, e a regra por `pathname` é viável no app real (o `App` re-renderiza a cada `mestral:navegar`, `App.jsx:124,128-130`).

**Contagem:** CORRIGIDOS **6** · ABERTOS **0** (0 bloqueadores · 0 atritos · 0 polimentos). **1 observação residual não-bloqueante** em REV16-05 (ver §2).

---

## 2 · REV16-01…06 — item a item

Legenda de arquivos (todos em `ux\24-barra-topo-icones\`): `02-tax` = `02-analysis\02-taxonomia-e-barra-padrao.md` · `03-rol` = `02-analysis\03-rolagem-documento-de-referencia.md` · `04-flx` = `02-analysis\04-fluxos-estados-copy-acessibilidade.md` · `05-heu` = `02-analysis\05-heuristicas-e-riscos.md` · `06-to` = `02-analysis\06-criterios-aceite-to.md` · `07-del` = `02-analysis\07-deltas-ux03-04-08-app-web.md` · `08-ho` = `02-analysis\08-handoff-ui-artefatos-implementacao.md` · `01-inv` = `02-analysis\01-inventario-topo-por-tela.md` · `01-sum` = `01-summary\resumo-ux.md`.

| Achado (R14) | Estado | Evidência no HEAD (`arquivo:linha`) |
|---|---|---|
| **REV16-01 · Bloqueador** — Ajuda vinda das configurações mostrava texto «Mesa» com destino `/c/:id/campanha`; o spec declarava isso «correto a preservar» | **CORRIGIDO** | **Destino, não só o rótulo.** `02-tax:148` (§3, bullet Ajuda): `origem='campanha'` → `{ texto: 'Mesa', destino: '/c/' + camp.cid + '/mesa', ariaLabel: 'Voltar para a Mesa' }`, e registra o estado hoje (`:21` cai em «Mesa», `:48` monta `/c/:cid/campanha` → texto aponta para Membros); `02-tax:84` (TB-02: «origem `campanha` normaliza p/ «Mesa» → `/c/:id/mesa`»); `02-tax:96` (correlato do `aba={origem}`: nenhuma das 5 abas marcada — aceitável, explícito); `04-flx:54-55` (F-06 passos 3–4: normaliza + `location.pathname === '/c/:id/mesa'`, **nunca** `/c/:id/campanha`); `04-flx:109` (§3.1, Voltar da Ajuda normalizado); `06-to:51` (TO-19 exige conferir o **`href` antes de acionar** + `location.pathname`); `07-del:95` (§7.4 `Ajuda.jsx:18–21, 48` `[chg]` — destino `/c/:id/mesa` e `ariaLabel`; `[keep]` `aba={origem}` em `:47`), `07-del:123` (§7.7 `App.jsx:178–180` continua gravando `rota.aba`; normalização na leitura), `07-del:126` (§7.8 teste de regressão REV16-01); `05-heu:38` (R-14 novo); `01-inv:79,84` (fato corrigido: texto «Mesa» com `href` `/campanha`); `01-sum:17` (DT-04); `00-index:60`. **Conferido no baseline `24d785d`:** `Ajuda.jsx:18–21` só resolve `nomeOrigem` (fallback «Mesa»), `:47` `aba={origem}`, `:48` `to={'/c/' + camp.cid + '/' + origem}`; `App.jsx:178–180` grava `rota.aba` para toda aba ≠ `ajuda`. `grep "comportamento atual correto\|correto e a preservar"` no diretório = **0**. |
| **REV16-02 · Atrito** — `aria-current` derivado da prop `aba` marcaria o ⚙ na Ajuda vinda de Membros/Convites/Ajustes | **CORRIGIDO** | `02-tax:109` (§2.5: «`aria-current` deriva do `pathname`, nunca da prop `aba`» + regra executável `…/ajuda` → `?`; `/c/:id/campanha(/(convites\|ajustes))` → ⚙; resto `undefined`; `rotaAtualPath()` em `router.js:111–113`); `02-tax:103-104` (tabela por pathname, «nunca na Ajuda»); `04-flx:154-155` (§4.2), `04-flx:81` (§2 matriz), `04-flx:171` (§4.3 leitor de tela); `05-heu:33` (R-09); `06-to:35` (TO-09 com a regressão explícita: `aba='campanha'` → só o `?` é atual, ⚙ sem `aria-current`); `07-del:80` (§7.2: importa `rotaAtualPath` de `router.js:111–113` — `Shells.jsx:3` já importa `navegar` —, `path = rotaAtualPath().split('?')[0]`, regex `/\ /ajuda\/?$/` no `?` e `/\/c\/[^/]+\/campanha(\/(convites\|ajustes))?\/?$/` no ⚙, **proibido** `aba === 'ajuda'`/`aba === 'campanha'`); `07-del:12` (§1), `07-del:126` (§7.8 teste de regressão); `08-ho:46` (§3 item 4). **Conferido no baseline:** `router.js:111–113` exporta `rotaAtualPath()` (pathname+search) e `ui.jsx:12–20` navega por `navegar(to)`; `App.jsx:124,128-130` guarda `path` em estado e escuta `mestral:navegar` — `rotaAtualPath()` lido no render do `CampaignShell` acompanha a rota nova. `grep "aba === 'ajuda'"` só aparece como proibição em `07-del:80`. |
| **REV16-03 · Atrito** — esperado do «< Mesa» × sub-abas sticky não fechado nos 2 viewports | **CORRIGIDO** | `02-tax:144` (§3 «Rolagem e sticky»): «< Mesa» **não** é sticky; sub-abas fixam (celular `top:0`, `app.css:72`; desktop `top:-20px`, `app.css:86`, sobre o padding-top de 20 px de `app.css:84`); `scroll-margin-top` no `h1`/alvos ≥ **altura visível** da faixa em cada viewport, medida no IB2/IB4, **não presumir 0**; verificação por Tab até o `h1` após trocar de sub-aba rolada; alvo ≥ 44 e foco visível nos 2 temas; `06-to:50` (TO-18 com o mesmo esperado); `05-heu:31` (R-07); `03-rol:37` (R-07) e `03-rol:80` (§4.3); `07-del:12` (§1 `ux\03 §3.6`, «não sticky») e `07-del:143` (§9: IB2 mede e entrega o valor); `08-ho:17` (§1 item 3); `01-sum:17` (DT-04). **Conferido no baseline:** `app.css:72` `.app-subabas{position:sticky;top:0}`, `:84` `.app-corpo{padding:20px 24px 28px}`, `:86` `.app-subabas{…top:-20px}`; `ds.css:512-513` `.ms-subaba{min-height:var(--alvo-min)}`. |
| **REV16-04 · Polimento** — `title` do tema com duas redações admitidas em TO-15 | **CORRIGIDO** | Literal única `Tema escuro — toque para claro` (escuro) / `Tema claro — toque para escuro` (claro), a atual de `Shells.jsx:25`: `06-to:44` (TO-15, «não há segunda redação admitida — REV16-04»); `02-tax:102` (§2.5 tabela), `02-tax:158` (§4.1), `02-tax:184` (§5); `04-flx:103-104` (§3.1); `07-del:78` (§7.2 `BotaoTema`); `08-ho:16` (§1 item 2), `08-ho:21`. **Conferido:** `grep "mudar para claro\|mudar para escuro"` em `ux\24-barra-topo-icones` = **0**; `grep "toque para claro\|toque para escuro"` = **10** linhas; `Shells.jsx:25` = `title={claro ? 'Tema claro — toque para escuro' : 'Tema escuro — toque para claro'}`. |
| **REV16-05 · Polimento** — TO-02/MED-5S sem dono nominal nem prazo | **CORRIGIDO** | `06-to:20` (MED-5S: **prints 1:1 lado a lado no IB2** (`ux\25`); rodada com 5 pessoas no **IB6** ou antes do aceite do IB4; `[NV]` declarado, nunca aprovar por inspeção); `06-to:25` (TO-02 com o mesmo dono + `[NV]` explícito); `05-heu:14` (H5), `05-heu:25` (R-01); `07-del:144` (§9); `08-ho:15` (§1 item 1), `08-ho:21` (§1 «Ajustes R14»), `08-ho:50` (§3 item 8: TO-02 só com a rodada — declarar `[NV]`); `01-sum:29`; `00-index:60`. **Conferido:** `grep IB6` = **16** linhas; `grep "nunca aprov\|não aprovar por inspeção"` = 9 linhas. **Observação residual (não reabre o achado):** não existe card **IB6** no board (`kanban.db`: IB1 `t_20347dbf`, IB2 `t_7e265a4f`, IB3 `t_647e5062`, IB4 `t_6625345`, IB5 `t_572cd91c`, FIX-IB1 `t_3b5c7802`, R14/R14b) — o texto mantém o gate alternativo «ou antes do aceite do IB4» (`06-to:20,25`; `08-ho:15`), então o TO-02 não cai em aprovação silenciosa; o orquestrador deve criar o IB6 ou apontar a rodada ao IB4. Fora do escopo do FIX-IB1. |
| **REV16-06 · Polimento** — TO-27 não cobria `/conta` com o novo scroller; skip-link para `#conteudo` sem `tabindex` e `h1` com `outline:none` | **CORRIGIDO** | `06-to:65` (TO-27, bloco «Em `/conta` (e filhas do AuthShell, TB-07) explicitamente (REV16-06)»: 1º Tab = «Pular para o conteúdo» → `#conteudo` (`<main class="ms-auth__principal">`, o scroller novo) recebe foco/rola dentro de `.ms-auth__principal`, sem corte por `overflow:hidden` de ancestral; foco **visível** (anel em `#conteudo`/`h1` por `:focus-visible`, ou o primeiro controle do cartão); Tab seguinte alcança o primeiro controle; repetir até o último controle; 360×800 e 1280×720; 2 temas); `03-rol:101` (§6 TO-27, com baseline `6181950`: `auth.jsx:26` sem `tabindex`, `auth.css:53–54` com `outline:none`); `07-del:115` (§7.6 `auth.jsx:8–49`: `[add]` `tabIndex={-1}` no `<main id="conteudo">`), `07-del:116` (`auth.css:53–54`: manter `outline:none` no repouso e dar anel em `:focus-visible`; `:focus-visible` discreto em `main#conteudo`); `08-ho:44` (§3 item 2), `08-ho:50` (§3 item 8), `08-ho:60` (§4 item 7 — IB5); `04-flx:60` (F-07 passo 1). **Conferido no baseline `24d785d`:** `auth.jsx:26` = `<main className="ms-auth__principal" id="conteudo">` (sem `tabindex`); `auth.css:53` `.ms-auth__titulo{…outline:none;…}` e `:54` `.ms-auth__titulo:focus-visible{outline:none;}`. |

---

## 3 · Conferência de escopo e não-regressão do FIX-IB1

- **Fronteira:** `git show --stat 24d785d` = 11 arquivos (os 10 de `ux\24-barra-topo-icones\` + `evidencia\pos-fase-b\fixib1-r14.md`), 126+/54−. `git status` no workspace confirma que `ux\25…`, `app\e2e\tests\16-rolagem.spec.mjs`, `zz-probe.spec.mjs`, `app\web\test\rolagem.test.jsx` e as edições em `app\web\{Shells.jsx,auth.jsx,auth.css}` seguem **fora** do commit (untracked/modified de outros cards, não tocados pelo FIX-IB1).
- **O que o R14 já aprovava e não foi reaberto:** taxonomia (DT-01), barra de 3 botões tema → Ajuda → ⚙ M/J (DT-02), «< Mesa» nos 7 pontos de inserção (DM-02 preservada), rolagem variante C (DT-06), `TO-01…TO-33` na numeração/prioridades — `06-to:88` segue **16 P0 / 17 P1**, 33 critérios; `01-sum:29` idem.
- **Contagens de controle (repetidas por este R14b no HEAD):** `mudar para claro\|mudar para escuro` = 0 · `comportamento atual correto\|correto e a preservar` = 0 · `toque para claro\|toque para escuro` = 10 · `IB6` = 16 · `REV16` citado em `00-index`, `01-sum`, `01-inv`, `02-tax`, `03-rol`, `04-flx`, `05-heu`, `06-to`, `07-del`, `08-ho`.
- **Coerência da regra executável (REV16-02):** `Shells.jsx` só importa `navegar` (`:3`), então o `import { rotaAtualPath }` do delta é mudança de uma linha; o app re-renderiza `CampaignShell` a cada navegação (`App.jsx:124,128-130` + `ui.jsx:12–20`), e os regex do delta casam as três rotas de configurações (`/c/:id/campanha`, `/campanha/convites`, `/campanha/ajustes`) e a Ajuda (`/c/:id/ajuda`), sem casar `aba`. Sem contradição com `TO-09`, `R-09` e `04` §4.2/4.3.
- **Sem contradição remanescente** sobre o destino da Ajuda: todas as menções ao `VoltarLink` vinda de configurações (`02-tax:84,148`; `04-flx:54-55,109`; `06-to:51`; `07-del:24,95,123,126`; `05-heu:38`; `01-inv:79,84`; `01-sum:17`) dizem «Mesa» + `/c/:id/mesa`. Os dossiers (`03-dossiers\01-fontes-lidas.md:14`, `03-dossiers\03-sprite-e-codigo-bruto.md:131`) mantêm o trecho literal do baseline — são retrato congelado, não contrato, e não conflitam.

---

## 4 · O que não foi verificado

- **App rodando com o IB4 aplicado:** o IB1 é contrato; nenhum TO foi executado no navegador (TO-18/TO-27, `scroll-margin-top` medido, `aria-current` em tela) — ficam com IB4/IB5/IB6, como o próprio fix declara (`[NV]`).
- **Rodada MED-5S com 5 pessoas:** não ocorreu; segue `[NV]` por definição (dono IB6 / antes do aceite do IB4). Ver observação residual de REV16-05 (IB6 ainda não existe como card no board).
- **Trabalho em paralelo no workspace:** `ux\25-barra-topo-icones-ui\` (IB2), `app\web\{Shells.jsx,auth.jsx,auth.css}` (IB4/IB5) e os testes e2e/probe não-commitados **não** foram lidos como evidência do FIX-IB1 nem revisados — o veredito vale para o commit `24d785d` (docs/spec).
- **Suítes de teste/build:** não executadas — o FIX-IB1 não altera código (`app\` intocado no commit); nada a rodar além de leitura de docs e conferência `git show`.
- **Aparelho iOS/Android real e leitor de tela:** `[NV]`, como o IB1 declara; sem impacto neste re-review de spec.
- **`web\` do original:** não lido (proibido pelo card).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\23-revisoes\R14-IB1-topo-icones.md
 -> Revisão R14 que abriu REV16-01…06 (achado e correção mínima)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixib1-r14.md
 -> Evidência do FIX-IB1: mapa REV16 → arquivo:linha, decisões, fronteira, contagens
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\02-taxonomia-e-barra-padrao.md:84,96,102-104,109,144,148,158,184
 -> Contrato: destino da Ajuda, aria-current por pathname, «< Mesa» não sticky, title literal
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\06-criterios-aceite-to.md:20,25,35,44,50,51,65,88
 -> TO-02/09/15/18/19/27 e contagem 16 P0/17 P1
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\07-deltas-ux03-04-08-app-web.md:78,80,95,115-116,123,126,143-144
 -> Deltas executáveis (Shells §7.2, Ajuda §7.4, auth §7.6, App §7.7, testes §7.8)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\24-barra-topo-icones\02-analysis\03-rolagem-documento-de-referencia.md:37,80,101
 -> R-07, §4.3 sticky/scroll-margin-top, §6 TO-27 em /conta
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Ajuda.jsx (24d785d):18-21,47-48
 -> Baseline: só o texto vira «Mesa»; href continua /c/:cid/campanha; aba={origem}
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\App.jsx (24d785d):124,128-130,178-180
 -> path em estado + listener mestral:navegar; origem da Ajuda gravada
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\router.js (24d785d):111-113
 -> rotaAtualPath() usado pela regra de aria-current
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\Shells.jsx (24d785d):3,25,202-205
 -> import navegar; title literal; header sem aria-current (delta §7.2)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\auth.jsx (24d785d):26 · styles\auth.css (24d785d):53-54 · app.css:72,84,86 · ds.css:512-513
 -> Baseline de REV16-06 e REV16-03 (main sem tabindex, h1 outline:none, sticky top:0/-20px, alvo 44)
```
