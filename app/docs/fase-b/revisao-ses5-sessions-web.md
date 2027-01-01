# R-SES5 · Revisão do SES5 — sessões ativas no app (`/conta`: bloco C79–C88, sair deste/de outros, estados, e2e)

- **Card:** R-SES5 (`t_8f467b19`; DESTINO `app\docs\fase-b\revisao-ses5-sessions-web.md`) · **Data:** 01/01/2027 (BRT).
- **HEAD revisado:** `0999f5c` (`0999f5c236aae5532ec1230de576d4a3ea1fb08c`, no momento do commit desta revisão). O SES5 está no commit local **`c184703`** (`c18470359911e97ec48c8ed693dfe935ae4e5d8e`, pai `263da27`); entre `c184703` e `0999f5c` entraram 4 commits de outros cards — `6909a9c` (R-PU5), `dd7d1bb` (FIX-PT-12), `74ecb0f` (R-PU3b) e `0999f5c` (re-review PT-F) — e **`git diff c184703..0999f5c` nos 10 arquivos do SES5 = vazio** (código do SES5 intacto no HEAD; o `git diff` foi refeito no HEAD corrente). A árvore de trabalho está suja por **outro card em andamento** (FIX-PU5: `Notificacoes.jsx`, `PushBanner.jsx`, `PushFaixa.jsx`, `push.js`, `sw/sw-template.js`, `push.test.js`, `sw-push.test.js`, testes de Notificações/Push e `ux\07-prototipo\index.html` — nenhum dos arquivos do SES5); não li essas alterações para efeito do veredito e não toquei em nada delas. Os comandos desta revisão rodaram com a árvore limpa em `c184703` (início) e `74ecb0f` (fim).
- **Commit do SES5:** `c184703` — `feat(web): sessoes ativas em Sua conta` (01/01/2027 02:29:03 −0300), **+1991/−2 em 10 arquivos** (`sessoes.jsx` 451, `sessoes.css` 201, `sessoes.test.jsx` 571, `sessoes-revalidacao.test.jsx` 131, `21-sessoes-conta.spec.mjs` 454, `AuthContext.jsx` +30, `auth.jsx` +4/−2, `Conta.jsx` +3, `index.html` +1, `evidencia\pos-fase-b\ses5-sessions-web.md` 147).
- **Método:** leitura do diff completo; UX `ux\28-sessions\02-analysis\` (pós-FIX-SES1: 02, 03, 04, 06, 09), UI `ux\29-sessions-ui\02-analysis\` (pós-FIX-SES2: 01, 03, 04, 05, 06) e `css\extensoes-sessoes.css`; backend SES4 (`routes\sessions-auth.route.js`, `auth.js:208-226`, `session-label.js`); execução real de `cd app\web && npm test`, `npx playwright test tests\21-sessoes-conta.spec.mjs` e `tests\12-conta-membros-sessao-og.spec.mjs`; **sonda própria em Chromium** (Playwright, app + servidor reais, conta real com 2 sessões via UA Android/iPhone, mais estresse com stub de 7 linhas) em 360×800 e 1280×720, tema escuro e claro. Nada do produto foi alterado; `web\` do original não lido; sem `kanban_create`; commit local, sem push.

---

## 1 · Veredito do SES5: **AJUSTES**

**0 Bloqueadores · 5 Atritos · 3 Polimentos.**

O SES5 **entrega o bloco C79–C88 de verdade e com boa qualidade**: está em `/conta` exatamente entre «Notificações» e «Sair» (medido no DOM real: `Seu e-mail → Como você entra → Senha → Notificações → Onde você está conectado → Sair → Excluir minha conta`), a lista vem do servidor com o rótulo de `session-label.js` renderizado **como texto** (o UA bruto nunca sai da API: `rotuloDeSessao` devolve só `navegador/sistema/rotulo` enumerados), a linha atual tem selo «Este aparelho» + `ms-sr` e **não tem botão**, as outras linhas têm o botão com `aria-label` contextual, a ação em massa vem depois da lista com/sem contagem, os estados A/B/C/D/F/S existem com a copy literal de `03`, a **região viva é uma só** (`.ms-sr role=status aria-live=polite aria-atomic=true`, vazia na carga) e o 429 fica **fora** dela (`AvisoEspera` sem role/aria-live, número em `span[aria-hidden]`, anúncio 1× com o N inicial — `MutationObserver` = 0 mutações no e2e), **nenhum `disabled`** em botão do bloco (`aria-disabled` + `aria-busy` + guarda no `onClick` em duas camadas), **TX-03 e TX-03c visíveis em todos os estados**, foco pós-remoção no próximo botão/`h2`, `Esc` devolve ao gatilho, «Sair dos outros aparelhos» abre SS-02 inline (sem `dialog`/`aria-modal`, 2 botões secundários 48), 401 cai no fluxo global (`/entrar?motivo=sessao&voltar=%2Fconta`, sem alerta do bloco), a sessão atual não cai (e2e: `/me` 200 + reload em `/conta`) e a revogada responde **401** no próximo `/me`. O CSS é cópia fiel de `extensoes-sessoes.css` menos `.ses-demo` (0 hex novo); `Conta.jsx` só ganhou import + `<SecaoSessoes />` (`:9,:115`); `auth.jsx` só a prop opcional `className` (`:56,:70`). Testes: **357/357** unit (SES5 = 30: 27+3) e **14/14** e2e (7 × 2 projetos). Sonda Chromium: **overflow 0** em 360/1280 nos 2 temas (e com 7 linhas/rótulos longos), botões **48 px**, linha em coluna a 360 / 2 colunas a 1280, Tab = DOM, anel de foco 2 px do DS nos 2 temas, `transition` 0 s (1e-05 s com `prefers-reduced-motion`).

**O que faz o veredito ser AJUSTES** (nada quebra o fluxo principal; são divergências de especificação e lacunas de cobertura):
1. **REV36-01** — a lista **não recarrega ao voltar o foco** (`visibilitychange`/`focus`): só o `/api/auth/me` do `AuthContext` revalida (SES-29). `ux\28\02` §5.7 / F-12, `ux\28\03` §7 (última linha) e `ux\28\09` §5.6 pedem `GET /api/auth/sessions` com throttle 30 s e o anúncio «A lista foi atualizada: N…».
2. **REV36-02** — o foco **não vai para [Tentar de novo]** em nenhum erro (carga D e revogação F-06): `AlertaAuth foco={false}` e nunca `pedirFoco('retry')`; `ux\28\04` §4 / `03` §8 / `09` §5.3 x `ux\29\06` §2.3 («quando o usuário tabula») — dois textos em conflito, nenhum refletido no código.
3. **REV36-03** — o anúncio do **rótulo desconhecido** sai «Você saiu de **Aparelho desconhecido**. …» em vez do texto de `03` §7 («Você saiu do aparelho que não sabemos qual…»): o ramo alternativo (`sessoes.jsx:205-209`) é **inalcançável** contra o servidor real, que sempre devolve `rotulo` não vazio.
4. **REV36-04** — o estado **H «já não estava»** é **inalcançável** com o servidor real: `DELETE` de linha já revogada devolve `204` idempotente (SES-39; `auth.js:232-244`, `sessions-auth.route.js:61-63`), e o cliente só troca o anúncio em `404`. SES-16/F-04 dizem «204 **ou** 404 → anuncia «Esse aparelho já não estava conectado…»» — é contradição de spec (não há como distinguir 204 nova de 204 já-revogada).
5. **REV36-05** — **SES-29 (P0) sem e2e**: o critério pede método `e2e (spy)` e o handoff sugere `visibilitychange` via `page.evaluate`; só há unit em jsdom (`sessoes-revalidacao.test.jsx`, 3 testes com `document.visibilityState` mockado).

Polimentos: REV36-06 (borda de 60 s em `rotuloUso`), REV36-07 (dois arquivos e2e nº 21), REV36-08 (e2e sem asserção de overflow/5+ sessões/SES-04 e SES-09).

---

## 2 · Achados `REV36-xx`

### REV36-01 · Atrito · dono: web (SES5) + UX (handoff SES2)
**Onde:** `app\web\src\components\sessoes.jsx:141-161` (efeito de carga, deps `[tick]`), `:186-191` (`recarregarLista`, chamada só em `:210` e `:274`), `app\web\src\context\AuthContext.jsx:182-210` (só `/api/auth/me`).
**O que:** o bloco nunca chama `GET /api/auth/sessions` ao voltar a aba (`visibilitychange` → visível) nem no `focus`; nenhum listener de `visibilitychange`/`focus` em `sessoes.jsx` (grep: os únicos são `AuthContext` SES-29, `Notificacoes.jsx:84`, `PushFaixa.jsx:42`, `pwa.js:189`). Cenário F-12/aba velha: o aparelho A revoga o aparelho X; a aba B (aberta) só descobre se o usuário agir (o `DELETE` vira 204/404 e a lista se corrige), mas **voltar à aba não refresca a lista** — que continua mostrando o aparelho X. `ux\28\02` §5.7 («ao voltar o foco (`visibilitychange` visível) refaz `GET` (throttle 30 s)»), F-12 («Voltar para B (`visibilitychange`) refaz o `GET` e a lista já vem certa»), `ux\28\09` §5.6 («recarregar `GET` ao voltar o foco (`visibilitychange` visível, throttle 30 s)») e `ux\28\03` §7 («Lista recarregada após voltar o foco (se mudou) → «A lista foi atualizada: {N} aparelho(s) conectado(s).»») **não estão implementados**; `ux\29\06` §2.2 não repetiu esse item e os critérios SES (SES-29) só trazem `/api/auth/me`.
**Correção mínima (escolher uma e alinhar os textos):** (a) em `SecaoSessoes`, `useEffect` para `visibilitychange` (visível) e `window.focus` chamando `recarregarLista()` com throttle ≥ 30 s (ref local), sem esqueleto e sem trocar a tela em erro; opcionalmente o anúncio de `03` §7 quando `total` mudar; ou (b) registrar em `ux\29\06` §2.2 que o bloco **não** refaz `GET` no foco (só `/api/auth/me`) e apagar/relativar a linha `ux\28\03:108` e o F-12. Teste: unit com `document.dispatchEvent(new Event('visibilitychange'))` (espia `GET` + throttle).

### REV36-02 · Atrito · dono: web (SES5) + UX (handoff SES2)
**Onde:** `app\web\src\components\sessoes.jsx:334-343` (D, `foco={false}` em `:339`), `:380-384` (erro inline, `foco={false}` em `:381`), `:141-161`/`:157` (`focarAposCarga` só existe **depois** de um retry que falha), `:341`/`:382` (`retryRef` existe mas nunca é alvo de `pedirFoco('retry')` fora de `:157`).
**O que:** em erro de carga (D) e em erro de `DELETE`/`POST` (F-06), o alerta aparece com `role="alert"` (lido pelo leitor de tela), mas o **foco fica onde estava** — no `h1` (D) ou no botão da linha/confirmar (revogação), e o `[Tentar de novo]` fica acima da lista (em 5+ linhas, longe). `ux\28\04` §4: «Erro inline (F-06) → **[Tentar de novo]** do alerta» e «Erro de carga (F-08) → **[Tentar de novo]**»; `ux\28\03` §8: «o foco vai para o botão «Tentar de novo» quando o alerta é erro de carga/revogação (ver 04 §4)»; `ux\28\09` §5.3 repete. Em conflito, `ux\29\06` §2.3 diz «o foco vai para [Tentar de novo] **quando o usuário tabula**» — o SES5 seguiu essa leitura (que também é a do `Conta.jsx:121-123`/`:424-431`), mas nenhum dos dois textos foi conciliado e nada nos testes fixa o comportamento.
**Correção mínima:** ao entrar em D e ao abrir o alerta de revogação, chamar `pedirFoco('retry')` (o `retryRef` já existe) depois do commit — `AlertaAuth` continua `foco={false}`; repetir o foco no retry que falha (já acontece). Ajustar `ux\29\06` §2.3 para não contradizer `ux\28\04` §4. Teste: unit `expect(document.activeElement).toBe(tentarDeNovo)` em D e no 500 do `DELETE`.

### REV36-03 · Atrito · dono: web (SES5)
**Onde:** `app\web\src\components\sessoes.jsx:205-209` (`s.rotulo ? 'Você saiu de ' + s.rotulo + … : 'Você saiu do aparelho que não sabemos qual. …'`).
**O que:** o servidor **sempre** devolve `rotulo` não vazio — `session-label.js:78-92` (`ROTULO_DESCONHECIDO = 'Aparelho desconhecido'` quando não há UA ou o navegador é «Outro») e `auth.js:218-224` espalha `...rotuloDeSessao(row.userAgent)`; o cliente ainda tem o fallback `'Aparelho desconhecido'` (`:316`). Logo, uma sessão sem UA / desconhecida tem `s.rotulo === 'Aparelho desconhecido'` (truthy) → o anúncio sai «**Você saiu de Aparelho desconhecido.** Esse aparelho vai precisar entrar de novo.» em vez do literal de `03` §7 / `02` §4 («Você saiu do aparelho que não sabemos qual. Ele vai precisar entrar de novo.»), que `ux\29\05` DIV-03 diz que **continua** valendo. O ramo alternativo é código morto contra a API real e não tem teste.
**Correção mínima:** `const semRotulo = !s.rotulo || s.rotulo === 'Aparelho desconhecido'`; usar o texto de `03` §7 quando `semRotulo`; teste com `rotulo: 'Aparelho desconhecido'`.

### REV36-04 · Atrito · dono: UX/contrato + web (SES5) (× SES4)
**Onde:** `app\web\src\components\sessoes.jsx:223` (`err?.status === 404` → anúncio H), `app\server\src\routes\sessions-auth.route.js:61-63` (`'already'` → `204`), `app\server\src\auth.js:232-244` (`revokeUserSession` devolve `'already'` → 204); critério **SES-16** (`ux\28\06:32`) × **SES-39** (`:75`).
**O que:** SES-16 (P0) diz «`DELETE` de linha que já não existe responde `204` **ou** `404` … anuncia «Esse aparelho já não estava conectado. A lista foi atualizada.»», e F-04 idem; mas o servidor SES4 cumpre SES-39 (`204` idempotente para linha própria já revogada/expirada) e só devolve `404` para id inexistente/outro dono. Resultado: na aba velha o clique responde **204** e o anúncio é «Você saiu de Safari · iOS. Esse aparelho vai precisar entrar de novo.» (falso: o aparelho já estava fora) — o texto H só dispararia num `404` que a listagem normal não produz. O `e2e` não cobre H (só unit com stub `404`: `sessoes.test.jsx:326-335`).
**Correção mínima (spec, não código):** registrar em `ux\28\06`/`02` F-04 que «204 idempotente → anúncio normal de saída; 404 → anúncio «já não estava»», e aceitar o texto atual (o efeito — linha some, `GET`, sem erro — já é o de sucesso). Se se quiser mesmo o anúncio H na aba velha, aí seria do SES4/contrato (retorno distinguível), não do SES5.

### REV36-05 · Atrito · dono: web/e2e (SES5)
**Onde:** `app\web\test\sessoes-revalidacao.test.jsx:1-131` (só unit) × `ux\28\06:60` (**SES-29**, método «e2e (spy)») e `ux\28\09` §5.10 / `ux\29\06` §2.5 (`visibilitychange` disparado com `page.evaluate` → `GET /api/auth/me` 401 → fluxo global).
**O que:** SES-29 é **P0** e o método pedido é e2e; os 3 testes entregues são jsdom com `document.visibilityState` redefinido (`:43-52`) e `Date.now` mockado — não provam `visibilitychange`/`focus` reais no Chromium, nem o throttle real, nem o 401 → `/entrar?motivo=sessao` a partir do foco. O e2e das sessões (`21-sessoes-conta.spec.mjs`) não toca em `/api/auth/me` por foco.
**Correção mínima:** um teste e2e: revogar a sessão via API, `page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))` (com `visibilityState` visível) e esperar `/entrar?motivo=sessao&voltar=%2Fconta`; e um `page.route` espião em `/api/auth/me` para provar 1× em 30 s.

### REV36-06 · Polimento · dono: web (SES5)
**Onde:** `app\web\src\components\sessoes.jsx:35` (`if (!(diff > 60000)) return 'agora mesmo'`); teste `app\web\test\sessoes.test.jsx:91` afirma `60_000 → 'agora mesmo'`.
**O que:** `03` §2 / SES-46 dizem «agora mesmo» (**< 60 s**) → «há N min» (**< 60 min**). Com `diff == 60_000` exatos o código ainda diz «agora mesmo» (borda de 1 s em 60 s). O teste fixa a borda errada.
**Correção mínima:** `if (diff < 60000) return 'agora mesmo'` (a negativa já cai aqui por `<`), e o teste passa a afirmar `60_000 → 'há 1 min'`.

### REV36-07 · Polimento · dono: e2e (SES5)
**Onde:** `app\e2e\tests\21-sessoes-conta.spec.mjs` × `app\e2e\tests\21-push.spec.mjs`.
**O que:** há **dois** arquivos numerados `21-` na suíte (PU5 e SES5). O `npx playwright test` global não perde nada, mas o nº deixa de identificar o card e os relatórios/evidências ficam ambíguos.
**Correção mínima:** renumerar um dos dois (ex.: `22-sessoes-conta.spec.mjs`) e ajustar a evidência.

### REV36-08 · Polimento · dono: e2e (SES5)
**Onde:** `app\e2e\tests\21-sessoes-conta.spec.mjs` (nenhum `expectNoHorizontalOverflow`, nenhum caso 5+ sessões/rótulo longo, nenhuma asserção de salto ≤ 8 px) × SES-04 (P0, método visual) e SES-09 (P0, «a altura do bloco muda < 8 px»).
**O que:** os critérios de layout de SES-04/09 ficam sem asserção na suíte; existe helper `expectNoHorizontalOverflow` em `helpers\fixtures.mjs:200` que o spec não usa, e o caso «Samsung Internet · Android» + 5+ linhas (SS-01 I) não é exercitado no e2e (só no catálogo do SES2). Nesta revisão medi (sonda, §3.3): 0 overflow com 7 linhas e rótulos longos/repetido/desconhecido — o produto está ok; falta o teste.
**Correção mínima:** acrescentar ao e2e um caso com rota stubada (6–7 linhas, rótulo longo) medindo `scrollWidth <= clientWidth` a 360 e 1280 e a ordem das colunas a 1280; se possível, medir A→B com `boundingBox`.

---

## 3 · Foco medido (sonda própria, Chromium real, app + servidor reais)

Conta nova por convite do GM + verificação de e-mail com UAs distintos (o mesmo caminho do e2e). API: `total: 2`, `rotulos: ['Chrome · Android' (atual:true), 'Safari · iOS' (atual:false)]`. Sonda: Playwright do `app\e2e`, `serviceWorkers: 'block'`, cookie `mestral_sid` da sessão Android, `localStorage.mestral.tema` = `claro`/escuro, `prefers-reduced-motion: reduce` no tema claro. Rodou com a árvore em `c184703`.

### 3.1 · 360×800 e 1280×720 × 2 temas (sessões reais)

| Medida | 360×800 (escuro · claro) | 1280×720 (escuro · claro) |
|---|---|---|
| `documentElement.scrollWidth − clientWidth` | **0 · 0** | **0 · 0** |
| Ordem dos `h2` do cartão | `Seu e-mail, Como você entra, Senha, Notificações, **Onde você está conectado**, Sair, Excluir minha conta` | idem |
| Linha | `flex-direction: column` | `row`, `min-height: 56px` |
| Botão da linha (`Sair deste aparelho — Safari · iOS`) | **328×48** · 328×48 | **175×48** |
| Botão em massa (1 outro) | 328×48 («Sair dos outros aparelhos») | 218×48 |
| Tab (real, dentro do bloco) | botão da linha → botão em massa (a linha atual não para) | idem |
| Anel de foco do botão (após Tab) | `solid 2px` — escuro `rgb(155,212,255)` · claro `rgb(31,95,153)` (tokens do DS) | idem |
| Região viva `.ms-sr[role=status][aria-live=polite][aria-atomic=true]` | **1** (texto vazio na carga) | **1** |
| `button[disabled]` / `[class*=destrutivo]` | 0 · 0 | 0 · 0 |
| `transition` de `.ses-linha` | `0s` (escuro) · `1e-05s` com `reduced-motion` (claro) | idem |
| Selo | «Este aparelho (onde você está agora)»; `li.ses-linha--atual` sem `button`/`a` | idem |
| TX-03 / TX-03c presentes | sim · sim | sim |
| Cores computadas (amostra) | escuro: selo fundo `rgb(240,178,74)` / texto `rgb(27,20,5)`; texto `rgb(242,232,213)` sobre `rgb(18,16,13)`; claro: selo `rgb(130,84,10)` / `rgb(255,253,247)`; texto `rgb(31,24,14)` sobre `rgb(236,227,208)` | idem |

### 3.2 · Estresse 360 (stub: 7 linhas — atual «Samsung Internet · Android» + outro igual + «Aparelho desconhecido» + Chrome/Firefox/Safari/Edge)

- 360: `overflowX = 0`; 7 linhas renderizadas (atual 100 px, outras 135 px); 6 botões «Sair deste aparelho — …» **328×48** + «Sair dos outros aparelhos (6)» **328×48**; rótulos sem corte/truncamento (`scrollWidth == clientWidth` em todos; «Samsung Internet · Android» 188 px).
- 1280: `overflowX = 0`; botões **175×48**; massa **241×48**; linhas de 81 px (atual 100).

### 3.3 · Estados exercitados fora da sonda (unit/e2e, contra o código deste HEAD)

A (esqueleto `role=status aria-busy aria-label`), C (vazio), D offline/500 + retry, 401 no GET e no DELETE → `/entrar?motivo=sessao&voltar=%2Fconta` sem alerta do bloco, 429 (contagem não-live, anúncio 1×, `el.click()` bloqueado, reabilita ao zerar sem recarregar, `MutationObserver` 0), SS-02 (1 e 2 outros, Esc, foco em [Cancelar], confirmar → C + foco no `h2`, 500/offline com grupo aberto, 429 no POST), 404/H, 409, 500 no DELETE + retry repetindo o `DELETE`, foco no próximo botão após remover a linha do meio, `/me` 401 na sessão revogada e 200 na atual + reload em `/conta`. Todos verdes nesta execução.

---

## 4 · Testes e números (executados de verdade neste HEAD)

| Comando | Resultado |
|---|---|
| `cd app\web && npm test` (árvore limpa, `c184703`) | **31 arquivos · 357/357** (10,9 s) — bate com a evidência |
| `npx vitest run test/sessoes.test.jsx test/sessoes-revalidacao.test.jsx` | **2 arquivos · 30/30** (27 + 3 = o nº da evidência) |
| `cd app\e2e && npx playwright test tests\21-sessoes-conta.spec.mjs` | **14 passed (43,3 s)** — 7 testes × [desktop-1280x720, mobile-360x800] |
| `npx playwright test tests\12-conta-membros-sessao-og.spec.mjs` (regressão) | **10 passed · 2 failed (1,7 m)** — as 2 falhas são em `:56` (`Sair` → `/entrar?motivo=saiu`) nos 2 projetos, **idênticas** às da evidência §11 (pré-existente do PU5: `AuthContext.sair` → `limparPushLocal` → `navigator.serviceWorker.ready` pendurado com SW bloqueado). Não é do SES5 (o diff do SES5 em `AuthContext.jsx` é só o novo `useEffect` 182-210; `sair`/`limparLocal` intactos) |

- **Cobertura do e2e (7):** lista real com 2 sessões + revogar uma + atual marcada + foco no `h2` + `GET` recarregado + `/me` 401 na revogada e 200 na atual + reload em `/conta`; SS-02 real (Cancelar focado, Esc, TX-12a, confirmar → C, anúncio, foco no `h2`, outra sessão cai); 401 ao revogar (sessão morta → `/entrar?motivo=sessao`, `motivo` sai da URL, `voltar=/conta`); 401 no GET (stub); A/D 500/offline + retry; 429 (`Retry-After: 5`); SS-02 com 2 outros (stub) + revogar a linha do meio → foco no próximo botão.
- **Unit (30):** datas (11 buckets de `rotuloUso` + `rotuloEntrou` + `tituloQuando`), A/B/B-1/C/D-500/D-offline/401-no-GET/TX-03c em A/C/D/termos proibidos, E/E-última/H/409/500-DELETE/offline-DELETE/429-DELETE, SS-02 abrir (2 e 1 outro)/Esc/confirmar/`revogadas` 0 e 2/500-POST/offline-POST/429-POST; revalidação no foco (3).
- **Lacunas de teste:** REV36-05 (SES-29 sem e2e), REV36-08 (SES-04/09 sem asserção), REV36-04 (H só com stub 404), sem teste do anúncio de rótulo desconhecido (REV36-03) nem do foco em [Tentar de novo] (REV36-02); `500`/`offline` no `DELETE` e `409` só em unit.
- **Nºs:** commit do SES5 **+1991/−2 · 10 arquivos**; `evidencia\pos-fase-b\ses5-sessions-web.md` 147 linhas — confere com o commit (`git show --stat c184703`).

---

## 5 · HEAD, commit desta revisão e o que não verifiquei

- **HEAD revisado:** `0999f5c` (no commit desta revisão); SES5 = `c184703`; `git diff c184703..0999f5c -- <arquivos do SES5>` **vazio** (4 commits de outros cards no intervalo: `6909a9c`, `dd7d1bb`, `74ecb0f`, `0999f5c`). Trabalho alheio não commitado no `app\web` (FIX-PU5) ignorado.
- **Commit desta revisão:** `docs(review): revisao do SES5 (sessoes web)` — **local, sem push**; só este arquivo.
- **Não verifiquei:** leitor de tela real (NVDA/VoiceOver) — a árvore ARIA foi lida por atributo e pelos testes; Safari/iOS/Firefox/Edge reais, alto contraste do Windows e zoom/texto a 200 % (SES-47); contraste **não remedido** ao vivo no app (herdo o SES2 `04`: 0 falhas, menor texto 5,44:1; o delta não tem hex novo e as cores computadas na sonda conferem com os tokens); salto de altura A→B ≤ 8 px ao vivo (herdado do SES2 `[V]`: 1 px; o CSS/markup do esqueleto é o mesmo); cada estado A/D/C/F/SS-02/409/404/500/offline na UI real do Chromium (provados por unit/e2e com stub; a sonda cobriu B real e B com 7 linhas); a suíte e2e **completa** (rodei só `21-sessoes-conta` e `12-conta-membros-sessao-og`); `web\` do original (proibido — nada do SES5 o toca); deploy/Pages e Política de Privacidade/README (pendências do dono, §8 da evidência).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\components\sessoes.jsx
 -> :16-18 TX; :30-59 datas (:35 borda 60 s — REV36-06); :61-68 Notas; :72-81 AvisoEspera; :103-449 bloco (:141-161 carga; :164-168 contagem; :171-182 foco; :186-191 recarregarLista; :205-209 anúncio — REV36-03; :213-239 sairDaLinha; :258-285 revogarOutros; :316 rotuloDe; :334-343 D; :380-384 alerta inline)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\sessoes.css
 -> :1-201 cópia de extensoes-sessoes.css sem .ses-demo (0 hex); :52 anel do h2; :185-194 1280; :199-201 reduced-motion
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\context\AuthContext.jsx
 -> :182-210 useEffect SES-29 (só /api/auth/me; :196)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Conta.jsx · components\auth.jsx · index.html
 -> Conta.jsx:9,:115; auth.jsx:56,:70 (className opcional); index.html:42 (link sessoes.css)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\sessoes.test.jsx · sessoes-revalidacao.test.jsx
 -> :88-115 datas (:91 borda — REV36-06); :120-570 estados (H só com 404 stub :326-335; SS-02 :424-570)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\21-sessoes-conta.spec.mjs · 21-push.spec.mjs
 -> spec SES5 7 testes (REV36-07 nº repetido; REV36-08 sem overflow)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\sessions-auth.route.js · auth.js · session-label.js
 -> route :33-65 (DELETE :61-63 204 idempotente — REV36-04); auth.js:208-226 listUserSessions; :232-244 revokeUserSession; session-label.js:78-92 rotuloDeSessao
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\ses5-sessions-web.md
 -> :1-147 evidência do SES5 (§5 números; §11 falha pré-existente PU5)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\28-sessions\02-analysis\
 -> 02 §5.7/F-12 (REV36-01); 03 §2/§7/§8 (REV36-03/06/02/01); 04 §4 (REV36-02); 06 SES-16/29/39/46 (REV36-04/05/06); 09 §5.3/§5.6 (REV36-01/02)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\29-sessions-ui\02-analysis\
 -> 01 (C79–C88); 03 §6; 04 (contraste/alvos [V]); 05 DIV-03 (§rótulo desconhecido); 06 §2.2/§2.3 (conflitos REV36-01/02)
```
