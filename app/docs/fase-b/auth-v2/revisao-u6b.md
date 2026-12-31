# R10b · Re-review curto do FIX-U6 — REV11-01…09 (R10) + U7-A1/U7-A3 (QA)

- **Card:** R10b (`t_266e0806`; DESTINO `app\docs\fase-b\auth-v2\revisao-u6b.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `64677c0be40942998eb24ace0cce453132a595c3` («test(e2e): cobre ajustes da revisao R10 e QA U7»). FIX-U6 = `f02f423` («fix(web): ajustes da revisao R10 (copy, timeout 10s, aria)», 15 arquivos) + `64677c0` (e2e + evidência). `origin/main` = `7ee0ac9`; cadeia **ahead 9, sem push**. Base do FIX-U6: `b7067ac` (R10). Todo `arquivo:linha` é do HEAD.
- **Método:** leitura dos diffs `f02f423`/`64677c0` + código no HEAD conferido item a item; **suíte `cd app\web && npm test` executada de verdade por este R10b: Vitest 5.1.2 — 17 arquivos · 166/166 testes, 7,84 s** (confere com a evidência do FIX-U6). **Nada foi corrigido** — só este arquivo. `web\` do original não tocado nem lido.
- **Não tocado:** `app\server\` (FIX-S `t_2ec102a2` em paralelo; a árvore está suja só com arquivos dele — `app.js`/`auth.js`/`google-auth.js`/`reauth.js` — e isso **não** entrou neste review nem no commit).

---

## 1 · Veredito do FIX-U6

**AJUSTES — 10 CORRIGIDOS · 1 AINDA ABERTO (U7-A1 parcial).**

Os nove REV11 estão corrigidos com código e teste apontáveis, e o U7-A3 está unificado no guard (provado por Vitest + e2e versionado). O único item que não fecha é o **U7-A1 (P0)**: o FIX cobre o caso do QA (reabrir o link no mesmo aparelho após o reset) e o formato inválido, mas um token **expirado ou já usado em outro aparelho/contexto** ainda abre no formulário e só vira «não vale» ao enviar — o próprio e2e 09 versionado assevera esse comportamento residual (`'a'.repeat(43)` → formulário, depois 410 ao salvar). A causa é estrutural e honesta na evidência do FIX-U6: o contrato-auth §3.12 não tem endpoint de verificação, e o servidor estava fora do escopo do FIX-U6 — não é defeito do código entregue, é uma **decisão de contrato pendente** (emendar o AX-29/AC-135 ou criar `GET` de verificação no servidor, dono U8/FIX-S). Como o critério aprovado (AX-29, P0) exige «nenhum campo de senha aparece quando o link não vale» para os três modos ruins, o veredito do FIX-U6 não pode ser APROVADO puro. Se o orchestrator aceitar emendar o critério para «formato inválido + mesmo aparelho», o FIX-U6 fecha como APROVADO com ressalva registrada.

**Contagem:** CORRIGIDO 10 (REV11-01…09 + U7-A3) · AINDA ABERTO 1 (U7-A1, parcial) · NÃO APLICÁVEL 0. Total avaliado: 11.

---

## 2 · Por item

### REV11-01 (Atrito) — copy «Sair da campanha» por cardinalidade — **CORRIGIDO**

- `app\web\src\screens\Campanha.jsx:56-62` (`textoMeusPersonagens`): frases completas por cardinalidade, sem placeholder algum — 1 → «Seu personagem X fica na mesa — você não vai poder editá-lo; o mestre continua vendo a ficha e pode apagá-la.»; 2 → «…editá-los… apagá-las.»; 3+ → «…e mais k…». `textoJogadorSaindo` (`:65-70`) concatena o meio e o fecho condicional. Grep por `editá-ele`/`apagá-{as}`/`{as}` em `src\` e `test\`: **só** as asserções negativas dos testes — zero ocorrência em código de produção.
- **Prova:** Vitest `r10-ajustes.test.jsx:43-64` (1/2/3+/0 personagens, `not.toMatch(/[{}]/)`); e2e `12-conta-membros-sessao-og.spec.mjs:108-120` — jogador com 1 ficha vê a frase completa em tela e o `innerText` do corpo não casa `/editá-ele|apagá-\{as\}|\{as\}/`. A correção mínima sugerida no R10 (frases completas) foi a adotada.

### REV11-02 (Atrito) — `AbortController` 10 s no boot/campanhas — **CORRIGIDO**

- `app\web\src\context\AuthContext.jsx:12` `TETO_BOOT_MS = 10_000`; `:27-41` `comTeto(ms, fn)` com `AbortController` + timer, `Promise.race`, normaliza `AbortError` → erro `tempo_esgotado` (`:15-18`, texto em `api.js:49`). `iniciar` (`:90`) envolve status→me→campaigns com um `signal` só; `carregarCampanhas` (`:72`) tem teto próprio. O `api.js:119-121` já propagava `signal` — nada foi preciso mudar no global.
- **Prova:** Vitest `r10-ajustes.test.jsx` (describe REV11-02): `comTeto` aborta em 10 s e rejeita `tempo_esgotado` com `signal.aborted=true`; boot pendurado mostra a faixa «Não consegui falar com o servidor agora…» + [Tentar de novo]; `carregarCampanhas` rejeita idem. Limite honesto: o teto cobre boot + recarga de campanhas, como o R10 pediu; ações de formulário continuam sem teto próprio (o R10 aceitava isso: «não precisa tocar o `api()` global»).

### REV11-03 (Atrito) — `aria-describedby` só com ids reais — **CORRIGIDO**

- `app\web\src\components\auth.jsx:204` (`CampoTexto`): `descritos = [dica ? …-desc : null, erro ? …-erro : null].filter(Boolean)`; o span do erro (`:212`) tem `id={cid+'-erro'}` e o da dica (`:211`) `id={cid+'-desc'}` — todo id referenciado existe. `:127-130,151,165,176` (`CampoSenha`): `descrito = [ajuda ? descId : null, erro ? erroId : null].filter(Boolean).join(' ')` e o span do erro ganhou `id={erroId}` — o caso sem ajuda (senha do login) agora referencia o erro.
- **Prova:** Vitest `r10-ajustes.test.jsx` (describe REV11-03, 3 casos): só erro, dica+erro e `CampoSenha` com requisitos+erro — em todos, `document.getElementById` de cada id referenciado é truthy e é o texto certo. Exatamente o teste que o R10 pediu.

### REV11-04 (Polimento) — `Esc` fecha confirmações inline + devolve foco — **CORRIGIDO**

- `Campanha.jsx:85-86` (`gatilhoRef`/`btnSairRef`), `:101-106` (`abrir` guarda `ev.currentTarget`), `:109-112` (`fecharConf` marca `focoPendenteRef` e limpa o erro), `:120-135` (effect com `conf` aberto escuta `keydown` no `document`: `Escape` → `preventDefault`/`stopPropagation` + `fecharConf()`; ao fechar, devolve o foco ao gatilho, com fallback ao [Sair da campanha] se o gatilho sumiu). Sucessos usam `fecharSemFoco` (`:114-118`) — não roubam o foco. Convites: `revogarRef` (`:366`), guardado em `:479`, devolvido em `:394-414` (Esc) e `:484-487` (`fecharRevogar`, usado pelo [Cancelar] em `:656`).
- **Prova:** e2e `12-conta-membros-sessao-og.spec.mjs:88-93` (Esc após [Remover] → grupo some + foco no botão [Remover…]; idem [Sair] em `:124-128`) e `14-convite-email.spec.mjs:46-50` (Esc no revogar → foco no botão [Revogar convite para…]). Os três painéis (remover/transferir/sair) compartilham o mesmo `conf`/`fecharConf` — transferência está coberta pelo mesmo caminho, embora o e2e assevere Esc em remover/sair/revogar.

### REV11-05 (Polimento) — `replaceState` de `motivo`/`perdidos` (F5 não repete) — **CORRIGIDO**

- `Auth.jsx:128-139`: o `Entrar` faz snapshot do anúncio em `useRef` na primeira leitura (`motivo`/`perdidos` lidos uma vez); `:146-153`: effect remove **só** `motivo` e `perdidos` da query via `history.replaceState`, preservando `voltar` e `erro`. O banner (`:219-222`) lê o snapshot, então o aviso continua em tela.
- **Prova:** Vitest `r10-ajustes.test.jsx` (describe REV11-05): URL vira `?voltar=%2Fc%2Fc1%2Fmesa` (sem `motivo`/`perdidos`), aviso visível, remontagem com a URL limpa não repete. e2e `12-…:188-215` assevera `not.toHaveURL(/motivo=/)` e `/perdidos=/`, `voltar=/campanhas`, e F5 sem repetir o aviso.

### REV11-06 (Polimento) — `google_cancelado` + `useGoogle` libera — **CORRIGIDO**

- `gsi.js:62-66` `tipoNotificacaoGoogle` lê `moment.type` (ou `type` direto em stubs); `:86-89`: o callback do `prompt` extrai o tipo e avisa `onCancel(tipo)` — dispensa sem tipo não avisa. `Auth.jsx:46-93` (`useGoogle`): `destravar()` idempotente (flag `encerrado`); `onCancel('cancel')` mostra o literal `ERROS_GOOGLE.google_cancelado` (`:28`) e destrava; dispensa silenciosa (`skipped`) só destrava. O caminho de credencial e o de erro de carregamento também destravam.
- **Prova:** Vitest `r10-ajustes.test.jsx` (describe REV11-06): `tipoNotificacaoGoogle` para `cancel`/`skipped`/vazio; `iniciarGoogle` com prompt stubado; `useGoogle` com `moment:{type:'cancel'}` mostra o literal e reabilita o botão. e2e `10-google-stub.spec.mjs:37-55`: stub com `moment:{type:'cancel'}` → literal visível. Observação: `not.ok-cancel`/dispensa do One Tap continua silenciosa por desenho (só destrava) — é o que o R10 pediu.

### REV11-07 (Polimento) — `theme-color` claro pré-paint — **CORRIGIDO**

- `app\web\public\tema.js:6-12`: no ramo claro, além de `data-tema`, o script do `<head>` (antes do paint) seta `meta[name=theme-color]` para `#ece3d0`. O meta padrão escuro continua em `index.html:7` (`#12100d`) e o `src\theme.js` segue trocando ao alternar em runtime — sem conflito.
- **Prova:** Vitest `test\tema.test.js` (caso REV11-07): com `localStorage.mestral.tema=claro`, executar o `tema.js` troca o meta para `#ece3d0`; sem escolha, mantém `#12100d`. É medição em jsdom sobre o arquivo real, não só leitura.

### REV11-08 (Polimento) — marca logada → `/` — **CORRIGIDO**

- `Shells.jsx:37-40` (`PublicShell`): marca sempre `to="/"` com o comentário LA-34; o import/uso de `useAuth` para decidir o destino saiu. Logado com 1 ativa, o guard do `/` (`router.js` `destinoRaizLogado`) resolve para a Mesa.
- **Prova:** e2e `11-landing-papeis.spec.mjs:97-104`: logado com exatamente 1 ativa em `/campanhas` → marca com `href="/"` → clique → `/c/:id/mesa`. Exatamente o cenário do R10.

### REV11-09 (Polimento) — testes (só-Google → definir senha, Esc/foco, contraste) — **CORRIGIDO**

- (a) **Definir senha:** e2e `10-google-stub.spec.mjs:58-…` — conta só-Google stub (`hasPassword:false`) → `/conta` → [Definir senha] → salvar → aviso em `/conta`. É o fluxo que o R10 pediu, com o mesmo padrão do stub existente.
- (b) **Esc/foco:** coberto em REV11-04 acima (três painéis, Vitest + e2e com assert de foco no gatilho).
- (c) **Contraste:** novo `test\contraste.test.js` — lê os tokens reais de `ds.css`/`auth.css` (escuro/claro), calcula luminância WCAG e exige ≥ 4,5:1 em 11 pares usados (texto/texto-2/texto-3/primária/sobre-primária/sobre-destrutivo/erro/sucesso/aviso/info/Google). Falha se algum par cair — é o «teste versionado» que o R10 pediu, não a medição avulsa.
- **Suíte própria:** `cd app\web && npm test` → **17 arquivos · 166/166 testes, 7,84 s** (eram 15/149; +2 arquivos, +17 casos). Confere com a evidência do FIX-U6.

### U7-A1 (P0, QA) — `/redefinir-senha` com token usado/expirado mostra «não vale» antes do formulário — **AINDA ABERTO (parcial)**

O que o FIX-U6 entrega, com prova:

- **Formato inválido:** `Auth.jsx:595` `TOKEN_RE = /^[A-Za-z0-9_-]{20,200}$/` (o mesmo do schema do servidor); `:618,624` — token malformado (`lixo123`) nasce com `invalido=true` e cai direto na tela «Este link não vale mais» (`:660-670`), **sem campo de senha**. Vitest `auth-v2.test.jsx:150-157`; e2e `09-auth-v2.spec.mjs:107-111` (heading visível + `getByLabel('Nova senha')` count 0).
- **Mesmo aparelho, link reaberto:** tokens consumidos (resposta 200 ou `410 link_invalid`) ficam em `localStorage['mestral.reset.usados']` (últimos 10) — `Auth.jsx:596-616` (`tokenJaUsado`/`marcarTokenUsado`), marcados em `:638` (sucesso) e `:640` (410). Reabrir `/redefinir-senha?token=<mesmo>` mostra «não vale» antes de digitar. Vitest `auth-v2.test.jsx:159-175` (reset com stub 200 → remonta → «não vale» sem campo); e2e `09-auth-v2.spec.mjs:95-104` (reabre o `mail.path` após o reset → «não vale» sem campo). **Este é exatamente o cenário do print 63 do U7** — o caso que o QA reprovou está corrigido.

O que continua aberto — e por quê:

- **Token expirado ou usado em outro aparelho/contexto** (outro navegador, aba anônima, link reaberto no celular depois de usado no desktop) **ainda abre no formulário** e só vira «não vale» ao enviar. O e2e 09 versionado assevera esse residual: `'a'.repeat(43)` (formato válido, token inexistente/expirado) → heading «Redefinir senha» com campo (`09-auth-v2.spec.mjs:113-122`), e o 410 só aparece após salvar.
- A régua aprovada é mais estrita: **AX-29** (`ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md:54`, P0) — «os três modos ruins → a mesma tela…; **nenhum campo de senha aparece quando o link não vale**», incluindo token expirado e token já usado, com esqueleto «Conferindo o link…» durante a validação. O contrato-auth §3.12 (`contrato-auth.md:205-209`) só define `POST /api/auth/reset-password` (que consome o token) — **não há endpoint de verificação**, e sondar com o POST no mount destruiria um token válido. Portanto o resíduo é um **gap de contrato**, não um defeito do código do FIX-U6: fechar exige `GET /api/auth/reset-password/token?token=…` (ou equivalente) no servidor — fora do escopo declarado do FIX-U6 (proibido tocar `app\server\`) e registrado na evidência dele.
- **Correção mínima (dono: servidor/U8 ou orchestrator):** endpoint de verificação sem consumo (busca por `token_hash` + `purpose` + validade, sem `used_at`, rate-limitado como o POST), e a tela monta em estado «Conferindo o link…» até a resposta; ou emenda formal do AX-29/AC-135 para «formato inválido + mesmo aparelho» com o resíduo aceito. Até uma das duas decisões, U7-A1 fica **CORRIGIDO no caso do QA / AINDA ABERTO no critério P0**.

### U7-A3 (P1, QA) — 401 pelo guard → `/entrar?motivo=sessao&voltar=…` unificado — **CORRIGIDO**

- `AuthContext.jsx:84-107` (`iniciar`): se este aparelho tinha sessão guardada (`lerSessaoLocal().user`) e o `GET /api/auth/me` responde 401 no boot, marca `sessaoExpirada: true` (o handler de 401 em tempo de execução já marcava, `:161`). `App.jsx:147,150` passa a flag ao guard. `router.js:151-158` (`checarAcesso`, ramo `!user`): com `sessaoExpirada`, o destino é `/entrar?motivo=sessao&voltar=` + `voltarSeguro(caminho)` (fallback `/campanhas`) — **o mesmo caminho do 401**. Visitante sem sessão guardada segue sem motivo (contrato §4.5 preservado, `:121` zera a flag nos outros ramos).
- **Prova:** Vitest `router.test.js:94-100` (sessão expirada → `motivo=sessao` + `voltar` sanitizado para `/campanhas`, `/c/c1/mesa`, `/conta`). e2e `12-conta-membros-sessao-og.spec.mjs:162-185`: login → `/campanhas` → sessão revogada no servidor (`POST /logout`) → navegação direta a `/campanhas` → «Sua sessão expirou.» visível, URL sem `motivo=` (REV11-05) com `voltar=/campanhas`, login volta à rota. É o caminho exato que faltava no probe 3 do U7 (§4 U7-A3).

---

## 3 · HEAD, números e o que não foi verificado

- **HEAD revisado:** `64677c0be40942998eb24ace0cce453132a595c3`. `origin/main` = `7ee0ac9ab3516cd9ab46b04cd977cd9cd01ad012` — FIX-U6 (2 commits) **sem push** (ahead 9 no total). Este R10b também é local.
- **Números (execução própria):** `app\web` Vitest **17 arquivos · 166/166 testes (7,84 s)** — confere com `evidencia\pos-fase-b\fixu6-r10.md`. O e2e completo (134 passed na evidência do FIX-U6) **não foi reexecutado por este R10b** — li os specs alterados (09/10/11/12/14) e conferi que cada assert citado existe e casa com o código; o verde do e2e é da evidência do FIX-U6, não medição minha.
- **Não verificado (e por quê):**
  - **e2e completo** — 5,8 min de suíte + servidor efêmero; este re-review é curto por desenho do card. Rodei a suíte web inteira (o que o card mandou) e li os specs novos linha a linha.
  - **Chromium 360/1280 + 2 temas + teclado em tela** — não levantei servidor efêmero nem probe próprio: os comportamentos novos (Esc/foco, copy, sessão expirada, definir senha) estão asseverados pelos specs e2e versionados 09–14 nos dois projetos; reverificar em tela duplicaria a evidência do FIX-U6 sem ganho. O `theme-color` pré-paint foi medido pelo Vitest sobre o `tema.js` real, não em Chromium.
  - **`app\server\` e o endpoint que falta para o U7-A1** — fora de escopo (FIX-S em paralelo); confirmei só que o contrato §3.12 não define verificação e que o servidor atual expõe apenas `POST /api/auth/reset-password` (`auth.route.js:430`).
  - **GIS real / conta Google real, envio real (Resend), leitor de tela real, Safari/iOS** — herdam o `[NV]` do R10/U7; nada mudou aí no FIX-U6.

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\revisao-u6.md` — REV11-01…09 originais (R10) que este re-review confirma item a item.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixu6-r10.md` — evidência do FIX-U6 (tabela por achado + números 166/166 e e2e 134).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\auth-qa.md` — U7-A1 (print 63) e U7-A3 (§4) originais.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Campanha.jsx` · `context\AuthContext.jsx` · `components\auth.jsx` · `screens\Auth.jsx` · `auth\gsi.js` · `router.js` · `App.jsx` — código do FIX-U6 no HEAD (copy, teto, aria, Esc/foco, replaceState, GIS, guard).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\public\tema.js` · `src\components\Shells.jsx` · `index.html` — theme-color pré-paint e marca `to="/"`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\test\r10-ajustes.test.jsx` · `test\contraste.test.js` · `test\tema.test.js` · `test\auth-v2.test.jsx` · `test\router.test.js` — suíte executada (166/166).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\09-auth-v2.spec.mjs` · `10-google-stub.spec.mjs` · `11-landing-papeis.spec.mjs` · `12-conta-membros-sessao-og.spec.mjs` · `14-convite-email.spec.mjs` — specs novos/alterados (lidos, não reexecutados).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` — §3.12 (sem endpoint de verificação) e §4.4/§4.5 (motivo/voltar).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\13-auth-ux\02-analysis\07-criterios-aceite-ax.md` — AX-29 (P0) vigente para o U7-A1 residual.
