# Verificação de segurança — UI do auth v2 (FIX-SUI + FIX-W2)

- **Card:** R12 (`t_aaf44fe2`) · **Data:** 2026-12-31 · **Assignee:** security-engineer
- **Objeto:** verificar, no HEAD, os **7 itens de UI** que o R11 (§2.2 de `seguranca-auth-fixs.md`) deixou para o frontend — entregues no **FIX-SUI** (`1137d43`) — e o **U7-A1 (P0)** do R10b, entregue no **FIX-W2** (`84f211d`).
- **HEAD revisado:** `1137d43079a0a01f86cbd2b0c67f764ffe993835` (`1137d43`, `fix(web): seguranca do auth v2 (nonce GIS, reauth, erros 403)`). Cadeia: `5876642` (R11) → `ef86f0e` (FIX-W1, GET de verificação) → `84f211d` (FIX-W2) → `1137d43` (FIX-SUI). Todo `arquivo:linha` abaixo é do **HEAD**.
- **Regra do card:** nada corrigido; `web\` do original não lido nem tocado; sem `kanban_create`; sem push. Directório de destino único deste card; commit local.
- **Método:** leitura dos diffs `84f211d`/`1137d43` + código no HEAD linha a linha; `cd app\web && npm test`; `cd app\server && npm test`; e2e Playwright recortado (specs 09, 10 e 15 × 2 projetos). Nenhum código, teste ou evidência foi alterado.

---

## 1 · Resultado por item

**Resumo: 7/7 APLICADO · 0 AINDA ABERTO · 0 PARCIAL.**

| # | Item (R11 §2.2 / R10b) | Status | Prova (`arquivo:linha` no HEAD) |
|---|---|---|---|
| 1 | **SA-04** — nonce por tentativa + credencial nova + 401 de nonce | **APLICADO** | `web\src\auth\gsi.js:73-83,95-106`; `web\src\screens\Auth.jsx:65-68,40-42`; `Conta.jsx:181-187,379-385` |
| 2 | **SA2-01** — exclusão só-Google com `credential` e `401 reauth_required` | **APLICADO** | `web\src\screens\Conta.jsx:348-350,377-397,439-447,454,466-468,480-485,493-500,624-643` |
| 3 | **SM-01** — `/conta/definir-senha` com `credential`/link e `reauth_required` | **APLICADO** | `web\src\screens\Conta.jsx:162-170,175-192,194-208,214-236,250-266,268-293` |
| 4 | **SA3-01/SA-01** — «Confirme seu e-mail» após aceite, definir senha depois, `403 email_not_verified` | **APLICADO** | `web\src\screens\Publicas.jsx:206-207,219-227,245-247,272-286`; `router.js:146-149`; `Auth.jsx:182-183,232-238,538-541,563-573` |
| 5 | **SA3-02** — `403 invite_email_mismatch` na tela do convite/join | **APLICADO** | `web\src\screens\Publicas.jsx:75-78,96-99,136,164-179` (join) e `:255` (accept); `web\src\api.js:53-54` |
| 6 | **SM-02** — `voltarSeguro` decodifica uma vez e rejeita `..`/`%5C`/`%2F` | **APLICADO** | `web\src\auth\voltar.js:9-16,18-40` |
| 7 | **U7-A1 (FIX-W2)** — `/redefinir-senha` confere o link antes do formulário | **APLICADO** | `web\src\screens\Auth.jsx:613,620-622,624-657,689-698,700-710,712-732,734-761` |

### 1.1 SA-04 — nonce do GIS — **APLICADO**

- **Nonce por tentativa:** `novoNonce()` (`gsi.js:73-83`) gera 24 bytes de `crypto.getRandomValues` → base64url **sem padding (32 chars)**, dentro da faixa 16..256 do schema do servidor; fallback `'n-' + base36` (±32 chars) também ≥16.
- **Vai no `initialize`:** `gsi.js:95-101` — `n` é derivado a partir de `novoNonce()` (só aceita `nonce` externo se `>= 16` chars, `:95`) e entra em `id.initialize({ client_id, auto_select:false, cancel_on_tap_outside:true, ux_mode:'popup', nonce: n, callback })`. O `callback` (`:102-105`) só chama `onCredential(credencial, n)` com a credencial não vazia — o nonce entregue é **o desta tentativa** (o do `initialize`), não o da resposta.
- **Vai no POST:** `Auth.jsx:65-68` — `onCredential: async (credential, nonce) => post('/api/auth/google', { credential, nonce }, { noAuthRedirect: true })`.
- **Credencial nova por ação sensível:** `iniciarGoogle` gera nonce novo a cada chamada (`gsi.js:91-95`), e os três chamadores chamam em cada gesto: login (`Auth.jsx:64`), definir senha (`Conta.jsx:181`) e excluir conta (`Conta.jsx:379`). `initialize` é reinvocado com nonce diferente a cada tentativa — provado em `seguranca-su.test.jsx:76-88` (`est.init.nonce !== cfg.nonce`) e no e2e `15-seguranca-ui` (`nonce !== nonce1` após o 401).
- **Trata 401 de nonce:** o servidor compara `payload.nonce === data.nonce` e devolve `401 google_token_invalid` (`server\src\routes\auth.route.js:603-611`, lido só para conferir o contrato do cliente). O cliente já mapeia `google_token_invalid` em `erroGoogle` (`Auth.jsx:40-42`) → `setErro` (`:74-75`) com a mensagem «Não consegui concluir o acesso pelo Google. Tente de novo ou entre com e-mail e senha.»; nas reautenticações, `401 reauth_required`/`google_token_invalid` limpa a credencial (`Conta.jsx:225-227` e `:480-482`).
- **Testes:** `web\test\seguranca-su.test.jsx:67-108` (3 casos: `novoNonce` aleatório/faixa; `initialize` recebe nonce e o callback devolve o mesmo; `useGoogle` manda `{credential, nonce}` e o 401 usa a mensagem existente). e2e `10-google-stub.spec.mjs:35-45` (nonce 16..256 no `initialize` e **o mesmo** no corpo do POST) e `15-seguranca-ui.spec.mjs:45-50`.
- **Vetor verificado negativamente:** nenhum `nonce`/`credential` vai para `localStorage`/`sessionStorage` (grep em `web\src\`: únicas ocorrências de storage com `token`/`cred`/`nonce` são zero).

### 1.2 SA2-01 — exclusão de conta só-Google — **APLICADO**

- O campo «E-mail da conta» **deixou de existir**: grep por `emailExclusao`/`E-mail da conta` em `Conta.jsx` → apenas o ramo de senha (`hasPassword`, `:611-622`) e o `exibir` do Google/`Definir senha` (`:624-643`). O e2e assevera `getByLabel('E-mail da conta')` com contagem **0** (`15-seguranca-ui.spec.mjs:38`).
- **Passo de reautenticação:** `confirmarComGoogle()` (`:377-397`) chama `iniciarGoogle` (nonce novo por tentativa); `credential` fica em estado (`:348`) e **nunca** em storage; o formulário só aparece com credencial (`:625-636`). `faltas` exige `confirmar com o Google` (`:439-442`) e `podeEnviar` (`:447`) trava o botão; `enviar` revalida (`:454`) e sai antes do POST (`:464`).
- **Corpo:** `:466-468` — `{ confirm:'EXCLUIR', credential }` (mais `password` se houver senha). **Sem `email`** — provado no e2e (`corpos[0]).toEqual({confirm:'EXCLUIR', credential})` e `corpos[0].email` `undefined`, `15-seguranca-ui.spec.mjs:55-56,71`).
- **`401 reauth_required`:** `:480-482` — limpa `credential`, volta ao passo do Google com «Confirme de novo com o Google»; a segunda confirmação (credencial nova) exclui (`15-seguranca-ui.spec.mjs:52-71`). `transfer_*`/`membership_changed` (409) também limpam (`:483-485`); `429` e offline preservam (`:493-498`); 5xx limpam (`:499-501`).
- **Conta sem Google e sem senha:** `:441` (`faltas` = «definir uma senha primeiro») e `:637-641` (card «Sua conta ainda não tem senha…» + link para `/conta/definir-senha`). A UI **não** usa o caminho `token` (confirmação por e-mail) que o servidor aceita em `/api/auth/delete` — é o trade-off registrado no FIX-SUI §5 (o servidor continua aceitando `token`; a UI opta por criar senha primeiro). Não reabre SA2-01: `reauth_required` só é alcançável com credencial; sem credencial o POST nem é emitido.
- **Testes:** `web\test\seguranca-su.test.jsx:173-218`; e2e `15-seguranca-ui.spec.mjs` (2 execuções, desktop+mobile).

### 1.3 SM-01 — `/conta/definir-senha` — **APLICADO**

- **Estado e fluxo:** `credential` em estado (`Conta.jsx:167`), `confirmarComGoogle` (`:175-192`, nonce novo), campo «Nova senha» só luego da confirmação (`:274-293` — sem credencial só há o botão «Confirmar com o Google»). `enviar` guarda `if (!credential) … return` (`:214`).
- **Corpo:** `:219` — `post('/api/auth/set-password', { newPassword: nova, credential })`.
- **`reauth_required`:** `:225-227` — `setCredential(null)` + «Confirme de novo com o Google» + «Nada mudou»; o campo de senha some (volta ao passo do Google). 2xx/5xx também limpam (`:234-236`); `429`/offline preservam (`:230-233`); `invalid_input` mostra o erro de campo (`:228-229`); `password_set` marca `jaTem` (`:224`).
- **Conta sem Google (convite por e-mail pós-SA-01):** `:250-266` — a tela NÃO pede senha; oferece «Enviar link para criar a senha» (`:194-208`), que chama `POST /api/auth/forgot-password` (`:198`) e leva ao `/redefinir-senha` (fluxo com token de `password_reset`, o mesmo que o servidor aceita como reauth por `token`). `429` respeita `Retry-After` (`:203`); `mail_unavailable` tem texto próprio (`:204`).
- **Sua conta (`Conta`):** a seção Senha distingue `hasPassword` / `hasGoogle` / sem senha (`Conta.jsx:95-110`), e `/trocar-senha` já tratava `password_not_set`/sem senha (`Auth.jsx:780-788`).
- **Testes:** `seguranca-su.test.jsx:111-171` (3 casos: só mostra a senha depois do Google e envia `credential`; 401 `reauth_required` volta ao passo; conta sem Google recebe o link); e2e `10-google-stub.spec.mjs` teste 3 (reautentica no Google, corpo `{newPassword, credential}`).

### 1.4 SA3-01 + SA-01 — aviso de confirmação e senha depois — **APLICADO**

- **Aceite de convite por e-mail não cai mais na Mesa:** `Publicas.jsx:245-247` — `precisaConfirmar = convite.legacyLinkOnly === false`; `pendenteRef` + estado `pendente` bloqueiam o efeito que redirecionava o aceite para a prévia (`:222`); a tela «Confirme seu e-mail» (`:272-286`) diz para onde o link foi, que a conta fica pendente e que **depois de confirmar a senha é definida em «Sua conta» → «Definir senha» (`/conta/definir-senha`)**. Convite legado (`email IS NULL`) segue na Mesa.
- **O link de confirmação abre com sessão ativa:** `router.js:146-149` — `/confirmar-email` com `token` na query é liberado mesmo com sessão (antes ia para `/campanhas` e o token nunca era consumido). Sem token, continua `/campanhas` (teste `router.test.js` novo, `1137d43`).
- **Confirmação → definir senha:** `Auth.jsx:566-573` — com `user.hasPassword === false` a tela «E-mail confirmado» mostra [Definir senha] (`:538-541`, entra na sessão e navega para `/conta/definir-senha`) e [Continuar para o Mestral]; com senha mantém o [Continuar] simples (`:574-578`).
- **Login `403 email_not_verified`:** `Auth.jsx:182-183` captura e preenche `naoVerificado`; o alerta (`:232-238`) agora diz «Depois de confirmar, você define a sua senha.» e oferece [Reenviar link de ativação].
- **Testes:** `seguranca-su.test.jsx:243-311` (aceite pendente → «Confirme seu e-mail»; `ConfirmarEmail` sem senha → [Definir senha] → `/conta/definir-senha`; com senha → [Continuar] simples); e2e `02-convites.spec.mjs` (aceite → «Confirme seu e-mail» → link do stub com a sessão aberta → «E-mail confirmado» → «Definir senha» → «Enviar link para criar a senha» → campanha na lista) e `09-auth-v2.spec.mjs:30-47`/`12-conta-membros-sessao-og.spec.mjs:74-78`.

### 1.5 SA3-02 — `403 invite_email_mismatch` — **APLICADO**

- **Tela do convite (`/convite/:token`, join):** `Publicas.jsx:96-99` — o 403 `invite_email_mismatch` de `POST /api/invites/:token/join` seta `mismatch` e o texto «Este convite foi enviado para outro e-mail. Saia e entre com a conta do e-mail convidado para entrar nesta mesa.»; `:136` faz `outroEmail` incluir `mismatch`, o que troca o aviso (`:168-169`: «Este convite foi enviado para `<mascarado>`…»), mantém o botão explicado e mostra **[Sair e usar outra conta]** (`:174-175`, `:107-115`). O botão «Entrar nesta mesa» continua clicável, mas o erro explica (não navega — e2e assevera `not.toHaveURL(/mesa/)`).
- **Aceite (`/convite/:token/aceitar`):** `Publicas.jsx:255` — `403 invite_email_mismatch` → alerta «Este convite foi enviado para outro e-mail» + «Para aceitar, use o e-mail `<emailMasked>`… entre com ela e toque em «Entrar nesta mesa»».
- **Mensagens globais:** `web\src\api.js:53-54` mapeia `reauth_required` e `invite_email_mismatch` (a lacuna que o R11 anotou).
- **Testes:** `seguranca-su.test.jsx:222-241` (accept) e `:266-282` (join com «Sair e usar outra conta»); e2e `02-convites.spec.mjs:42-56` (antes esperava entrar na mesa; agora espera o 403 e o botão sair).

### 1.6 SM-02 — `voltarSeguro` — **APLICADO**

- `web\src\auth\voltar.js:16` — `SUSPEITO = /%5c|%2f|%2e/i`; `:23-24` rejeita `\\` e `SUSPEITO` no cru; `:26` **decodifica uma vez** (`decodeURIComponent`, exceção → `null`); `:27-29` revalida início `/`, `\\` e `SUSPEITO` no decodificado (fecha dupla codificação `%252e%252e` → `%2e%2e`); `:30` rejeita controles; `:31-34` extrai o caminho (sem `#`/`?`) e rejeita segmento `..`/`.`; `:35-38` barra `/api` e rotas proibidas.
- Retorna o valor **original** (`:39`) — validado, nunca o decodificado; quem consome é `router.js:143`/`:159` (`encodeURIComponent`) e `Auth.jsx:127`/`:507`.
- **Testes:** `router.test.js:133-153` (18 vetores: `../`, `%2e%2e` maiúsc/minúsc, `%5C`/`%5c`, `%2f`/`%2F`, `%252e%252e`, `/%65ntrar`, `/%2f%2fevil.com`; + caso legítimo `/c/c1/mesa?q=a%20b`). Efeito colateral aceito (over-strict): `%2E` em query legítima é recusado → destino `/campanhas`.

### 1.7 U7-A1 (FIX-W2) — `/redefinir-senha` — **APLICADO**

- **Formato antes da rede:** `Auth.jsx:613` `TOKEN_RE = /^[A-Za-z0-9_-]{43}$/` (o mesmo `isWellFormedAuthToken` do servidor); `:626-628` token fora do formato nasce `invalido` sem GET; `?token=` vazio nasce `sem-token` (`:678-687`).
- **Estado «Conferindo o link…»:** `:638-657` — `comTeto(TETO_BOOT_MS, signal => get(urlVerificarToken(token), {signal, noAuthRedirect:true}))`; `:640-642` limpa o erro e põe `fase='conferindo'`. A tela (`:700-710`) é um esqueleto em `role="status" aria-busy="true" aria-live="polite" aria-label="Conferindo o link"` com o texto «Conferindo o link…» e **sem `<input>`**.
- **Só `valido:true` abre o formulário:** `:646` `if (r && r.valido === true) setFase('form'); return` — qualquer outra resposta 2xx (200 uniforme com `valido:false`, corpo nulo, `motivo` de qualquer tipo) cai em `setFase('invalido')` (`:647`). O **200 uniforme do GET não aborta**: não há exceção e o ramo `invalido` (`:689-698`) mostra «Este link não vale mais» + [Pedir novo link] + [Voltar a entrar], **sem campo** (o `<form>` só existe em `:734-761`).
- **Rede/timeout/429/5xx:** `:649-654` → `fase='erro'`; `:712-732` mostra o alerta com a razão (`status 0` → conexão; `tempo_esgotado`; `too_many_requests` com `Retry-After` em `iniciarEspera`, `:651`) e [Tentar de novo] (`:724`, reexecuta o efeito por `tentativa`), também sem campo.
- **Corrida conferir × salvar:** `410 link_invalid` no POST → `setFase('invalido')` (`:670`), sem campo. `o localStorage['mestral.reset.usados']` do FIX-U6 foi **removido** — não há token em claro no aparelho (o GET cobre reabrir e outro contexto).
- **Serviço de cache:** o service worker só cacheia `GET /api/campaigns` (`web\sw\sw-template.js:97`); `GET /api/auth/reset-password/:token/verify` **não** é cacheado — não há risco de `valido:true` servido do cache offline.
- **Contrato do GET (lido só para conferir):** `server\src\routes\auth.route.js:557-578` — 200 uniforme `{valido:true}`/`{valido:false, motivo}` (sem consumo), 429 com `Retry-After` por IP e por token-hash.
- **e2e 09 coerente:** `09-auth-v2.spec.mjs` — `'a'.repeat(43)` → heading «Este link não vale mais» + `Nova senha` contagem **0** (`:137-138`, `:143-145`); token usado em **outro contexto** (2º browser/contexto, sem cookies/localStorage) → «não vale» sem campo (`:122-128`); «Conferindo o link…» com `route` travando o GET: `role=status` + `aria-busy` + 0 campos, e ao soltar `{valido:false, motivo:'expirado'}` → «não vale» (`:154-172`); erro de rede (`route.abort`) → «Redefinir senha precisa de conexão.» + [Tentar de novo], sem campo (`:175-185`). O teste 1 e o 4 foram reconciliados com SA-01/SA3-01/cooldown (não são do FIX-W2 nem deste card).

---

## 2 · Veredito

**APROVADO** — 7/7 itens **APLICADO**, 0 abertos, 0 parciais.

Os seis itens de UI do R11 (§2.2) e o U7-A1 estão no HEAD com prova apontável (`arquivo:linha` + teste web + e2e onde é barato). Nenhum regressão de segurança introduzida pelas mudanças em `web\` e `e2e\`.

**Observações residuais (não reabrem nenhum item) — registradas para o U9/operador:**

1. **Nonce é escolhido pelo cliente** (`gsi.js:95` aceita `nonce` externo; nenhum chamador passa). Comportamento igual ao do FIX-S (o servidor compara `payload.nonce === body.nonce`); um ID token **ainda não usado** capturado continua utilizável uma vez até `exp` — o reuso é o que a guarda fecha (R11 §1.2). Não é regressão da UI.
2. **Exclusão de conta sem Google e sem senha** não tem tela própria: a UI exige criar senha antes (`Conta.jsx:441,637-641`); o servidor aceita `token` de e-mail em `/api/auth/delete`, mas a UI não o envia. Trade-off documentado no FIX-SUI §5; o `407/401 reauth_required` não é alcançável sem credencial, então não abre sessão sem prova.
3. **`voltarSeguro` é mais estrito do que o mínimo**: recusa `%2E` em qualquer posição de query (ex.: `?q=%2E`), devolvendo o destino fallback `/campanhas`. Sem custo de segurança.
4. **Conta pendente (e-mail não confirmado) segue com sessão válida** e a tela do aceite oferece [Ir para Minhas campanhas] (`Publicas.jsx:282`). É o comportamento do servidor pós-FIX-S (R11 §1.1 observação); não é item deste card.
5. **Docs defasados (fora do destino):** `implementacao-web.md:60` ainda diz «preço de `/redefinir-senha` não pré-valida o token» (superado pelo FIX-W1/W2); `e2e\README.md` lista 7 specs (defasado desde antes).

---

## 3 · HEAD, execução e o que não verifiquei

### 3.1 Execução (real, nesta máquina)

| Comando | Resultado |
|---|---|
| `cd app\web && npm test` (Vitest 5.1.2) | **18 arquivos · 184/184 testes** (23,18 s; 2026-12-31 03:25 local) |
| `cd app\server && npm test` (Vitest 5.1.2) | **29 arquivos · 176/176 testes** (9,30 s) |
| `cd app && npm run build` | ok (dist + sw.js, 30 arquivos no precache) |
| `cd app\e2e` Playwright (`E2E_SKIP_BUILD=1 npm run e2e -- tests/15-seguranca-ui.spec.mjs tests/09-auth-v2.spec.mjs tests/10-google-stub.spec.mjs`) | **22 passed · 0 failed · 0 flaky** (5,2 min; 11 testes × 2 projetos `desktop-1280x720` / `mobile-360x800`): `15-seguranca-ui` 2/2, `09-auth-v2` 12/12, `10-google-stub` 8/8 |

- Números do `web` conferem com a evidência do FIX-SUI (18/184). Base anterior ao FIX-SUI: 17/170 (FIX-W2) e 17/166 (FIX-U6).
- `git status` limpo no início e no fim; nenhum arquivo de código alterado por esta verificação.

### 3.2 O que NÃO verifiquei (e por quê)

| Item | Por quê |
|---|---|
| **Google real** (GIS One Tap/popup, ID token assinado de verdade, JWKS de produção, consentimento) | sem credenciais/consentimento Google; o GIS é stub nos testes (como no U6). Verifiquei o contrato do cliente (`initialize({nonce})` → `{credential, nonce}` → `POST /api/auth/google`) e o ramo `401 google_token_invalid` com o stub. |
| **Resend real** (entrega, SPF/DKIM, `subject` no provedor) | sem `RESEND_API_KEY`; o envio é o outbox stub da suíte. Os textos de e-mail/fluxo (`verify_email`, `password_reset`) foram exercitados só pelo stub. |
| **CSP real no navegador com o script do GIS** (`style-src accounts.google.com/gsi/style`, `form-action`) | depende de rede/Google real; SA-05 segue «não validado com Google real» (R11 §1.3). O e2e stuba o GIS por `page.route`, que **não** passa pela CSP do servidor. |
| **2 temas × 360/1280 em Chromium** | os dois viewports estão cobertos pelos projetos Playwright (`desktop-1280x720` / `mobile-360x800`); os dois temas (claro/escuro) **não** foram medidos à mão em tela — a diferença de tema é só CSS (`tema.js`), não muda comportamento; `theme-color` já foi medido no R10b. Sem servidor+Chromium próprio (o recorte e2e já cobre os dois viewports). |
| **e2e completo (14 specs × 2)** | recortei 09, 10 e 15 (os que tocam os itens) — **22/22 passed, 0 flaky** na minha execução; o resto (02, 12, 14, …) foi lido no diff e nas evidências, não reexecutado. `02-convites` e `12-…` foram ajustados pelo FIX-SUI para SA-01/SA3-01/SA3-03; o verde deles é da evidência do FIX-SUI (138 passed · 2 flaky · 0 failed), não medição minha. |
| **Leitor de tela real / Safari/iOS** | herda `[NV]` do U6/U8. |
| **Multi-Machine** (lockout, replay, cooldown em memória) | instância única por desenho (R11 §1.2). |

---

## 4 · Publicação

- Destino: `app\docs\fase-b\auth-v2\seguranca-auth-ui.md` (este arquivo).
- Commit local (**sem push**): `docs(security): verificacao das pendencias de UI do R11`.
- Nenhum arquivo de `app\web\`, `app\e2e\`, `app\server\` ou `web\` do original foi modificado por esta verificação.

## SOURCES (navegação)

- `app\docs\fase-b\auth-v2\seguranca-auth-fixs.md` — R11: §1.1–1.3 (achados do FIX-S) e §2.2 (as 6 pendências de UI aqui verificadas).
- `app\docs\fase-b\auth-v2\revisao-u6b.md:69-80` — R10b: U7-A1 (P0) e o que ficou aberto no FIX-U6.
- `evidencia\pos-fase-b\fixs-ui.md` — evidência do FIX-SUI (`1137d43`): tabela pendência → arquivo → teste, decisões (§2) e limites (§5).
- `evidencia\pos-fase-b\fixw2-u7a1.md` — evidência do FIX-W2 (`84f211d`): máquina de estados de `/redefinir-senha`, e2e 09, verificação.
- `app\web\src\auth\gsi.js:73-112` — `novoNonce`, `iniciarGoogle` (nonce, callback).
- `app\web\src\auth\voltar.js:9-44` — `voltarSeguro`/`destinoPosLogin`.
- `app\web\src\screens\Auth.jsx:46-93,160-241,501-605,607-762` — `useGoogle`, `Entrar`, `ConfirmarEmail`, `RedefinirSenha`.
- `app\web\src\screens\Conta.jsx:95-110,150-297,345-504,610-665` — seção Senha, `DefinirSenha`, `ExcluirConta`.
- `app\web\src\screens\Publicas.jsx:66-190,192-296` — `Convite` (join) e `ConviteAceitar`.
- `app\web\src\api.js:24-69,121-155` — mensagens (`reauth_required`, `invite_email_mismatch`) e `api()`.
- `app\web\src\router.js:122-162` — `checarAcesso` (`/confirmar-email?token` com sessão, `voltarSeguro`).
- `app\web\sw\sw-template.js:97` — escopo do cache de API (só `/api/campaigns`).
- `app\server\src\routes\auth.route.js:557-578,603-611` — GET de verificação do reset e checagem de `nonce` (lidos só para conferir o contrato do cliente).
- `app\web\test\seguranca-su.test.jsx` (12 casos), `app\web\test\router.test.js:133-153`, `app\web\test\auth-v2.test.jsx` — testes web.
- `app\e2e\tests\15-seguranca-ui.spec.mjs`, `09-auth-v2.spec.mjs`, `10-google-stub.spec.mjs`, `02-convites.spec.mjs`, `12-conta-membros-sessao-og.spec.mjs` — e2e.
