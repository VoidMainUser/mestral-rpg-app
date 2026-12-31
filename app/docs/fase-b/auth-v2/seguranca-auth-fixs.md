# Reverificação de segurança — FIX-S (correções do U8) do auth v2

- **Card:** R11 (`t_e8f355d0`) · **Data:** 2026-12-31 · **Assignee:** security-engineer
- **Objeto:** reverificar o FIX-S (`fix(server): correcoes de seguranca do auth v2 (SA-01, SA3-01, atritos)`) contra o parecer U8 (`app\docs\fase-b\auth-v2\seguranca-auth.md`, commit `96e5bc5`). Nada foi corrigido por esta revisão; `web\` do original não foi lido; sem `kanban_create`; sem push.
- **HEAD revisado:** `c933ae794c8b6fb8214b9cbb9ef434ab62602686` (`c933ae7`). Todas as referências `arquivo:linha` abaixo são do **HEAD** (conferidas via `git show c933ae7:<path>`).
- **Árvore de trabalho durante a revisão:** o **FIX-W1 (`t_dd763e92`)** começou a alterar `app\server\` durante esta revisão (`auth-tokens.js`, `routes\auth.route.js`, `test\contrato-rotas.test.js` — 05:11Z). Esses arquivos **não foram tocados** por mim; o FIX-S em si é `c933ae7`. A revisão descarta o diff do FIX-W1 (não revisado). Observação: os números de linha do working tree em `auth.route.js` já estão deslocados pelo FIX-W1.
- **Baseline:** U8 = **2 Bloqueadores · 8 Atritos · 10 Polimentos** (SA-01…SA-11, SA2-01/02, SA3-01…04, SM-01…03).
- **Prova de execução:** `cd app\server && npm test` → **28 arquivos, 171/171 testes** (Vitest 5.1.2, 7,54 s; executado em 02:10:49 local, quando o working tree tinha só o acréscimo aditivo do FIX-W1 em `auth-tokens.js`). Probe próprio (P1/P2/P3/P4 + accept) em `%LOCALAPPDATA%\hermes\profiles\security-engineer\cache\scratch\r11-probe\`.

---

## 1 · Resultado por achado

### 1.1 Bloqueadores (2/2 CORRIGIDOS)

| Achado | Status | Correção verificada no HEAD | Evidência (`arquivo:linha`) | Probe / teste |
|---|---|---|---|---|
| **SA-01** — conta pendente mantinha a senha do registrante ao ser ativada | **CORRIGIDO** | `verify-email` zera `password_hash` quando `email_verified_at IS NULL` na mesma transação em que marca a verificação (e revoga tokens abertos); os **dois** ramos de ativação via Google (identidade `sub` já vinculada a conta pendente e vínculo por e-mail a conta pendente) também setam `email_verified_at` e `password_hash = NULL` | `auth.route.js:415-426` (verify-email); `auth.route.js:610-616` (Google, `sub` existente); `auth.route.js:643-650` (Google, vínculo por e-mail) | **P1** próprio: verify 200, `verifiedAtSet=true`, `passwordHashNull=true`, login com senha do registrante → **401 `invalid_credentials`**, cookie de sessão emitido. **P2** próprio: google 200 `{created:false, linked:true, hasPassword:false}`, `passwordHashNull=true`, login atacante → **401**. Testes `fix-u8-seguranca.test.js:67-139` |
| **SA3-01** — `accept` ignorava o e-mail convidado e criava conta verificada | **CORRIGIDO** | `accept` exige `normalizeEmail(data.email) === normalizeEmail(invite.email)` quando `invite.email != null` → **`403 invite_email_mismatch`** antes de criar qualquer usuário; para convite com e-mail cria conta **pendente** (`email_verified_at = NULL`) e dispara `verify_email` (24 h). **Legado `email IS NULL` permanece aberto e nasce verificado** (decisão documentada) | `acceptSchema` em `invites.route.js:46-55`; checagem `:466-470`; `legacyLinkOnly` `:474`; criação pendente `:481-484`; `verify_email` `:510-522`; envio `:532-536`; legado `:483` | **P3** próprio: convite p/ `convidado@` + accept com `outro@` → **403 `invite_email_mismatch`**, 0 usuários criados; accept com `convidado@` → **201**, `email_verified_at = null`, `verify_email` enviado, login antes de verificar → **403 `email_not_verified`**; convite legado (`email IS NULL`) → **201** com conta verificada. Teste `fix-u8-seguranca.test.js:141-...` |

**Observação de comportamento (não reabre SA3-01):** o `accept` de convite por e-mail com conta pendente **emite sessão** (`invites.route.js:537-538`); no probe, com o cookie do `accept`, `GET /api/auth/me` e `GET /api/campaigns` responderam **200** mesmo com `email_verified_at = NULL` (`requireAuth` em `auth.js:229-247` não checa verificação). Não é escalada: o e-mail precisa ser exatamente o convidado e o token só foi entregue naquela caixa (ou é o próprio convidado). Também verificado: se a pessoa clica no `verify_email` depois do accept, o `password_hash` escolhido no accept é zerado (SA-01) e `login` volta a `401` — **a UI deve orientar a definir a senha depois** (ver §2.2).

### 1.2 Atritos (8/8 CORRIGIDOS no servidor; 3 com pendência de UI)

| Achado | Status | Correção verificada no HEAD | Evidência (`arquivo:linha`) | Probe / teste |
|---|---|---|---|---|
| **SA-02** — login sem freio por conta | **CORRIGIDO** | Mapa em memória de falhas por `sha256(email normalizado)`; 10 falhas em 15 min → `429` + `Retry-After` até a mais antiga expirar, **independente de IP**; sucesso (ok ou `unverified`) limpa; teto de 10 000 chaves com poda | `auth.route.js:155-189` (mapa/funções), `:331-345` (uso no login) | Teste `fix-u8-seguranca.test.js:222-269` |
| **SA-03** — `change-password` sem limite próprio da senha atual | **CORRIGIDO** | Bucket dedicado `5/min` por usuário (`${userId}:change-password`, IP ilimitado) → `429` + `Retry-After`; senha atual errada audita `auth.change_password outcome:'invalid'` | `password-change.route.js:25-45`, `:57-59`, `:69-75` | Teste `fix-u8-seguranca.test.js:271-305` |
| **SA-04** — ID token Google sem `nonce`/anti-replay | **CORRIGIDO (servidor) — UI PENDENTE** | (1) Guarda de replay por credencial (`jti` → `sub+iat` → `sha256(credential)`; TTL até `exp`, teto 24 h) decorada no app e usada em `/api/auth/google` **e** na reauth; replay → `401 google_token_invalid` + auditoria `outcome:'replay'`. (2) `nonce` opcional no corpo; token com `nonce` exige igual; `nonce` na req sem `nonce` no token → 401 | `google-auth.js:190-240`; `app.js:211-214` (decorate) e `:379-388` (ctx); `auth.route.js:85-90` (schema), `:568-589` (checagem); `reauth.js:57-59` | **P4** próprio: mesma credencial 2× → **200 / 401** e **1 sessão** criada; `nonce` divergente → 401; `nonce` igual → 200. Teste `fix-u8-seguranca.test.js:307-387` |
| **SA2-01** — exclusão de conta só-Google sem reautenticação | **CORRIGIDO (servidor) — UI PENDENTE** | Conta só-Google exige `credential` (ID token fresco, `email_verified===true`, `provider_sub` vinculado a **esta** conta, consumo único) **ou** `token` (confirmação por e-mail, `password_reset`, 30 min, single-use, do próprio usuário); sem nenhum → `401 reauth_required`; `email` digitado só é conferido se enviado (divergente → `401 email_mismatch`) e não é prova | `account.route.js:21-28` (schema), `:90-117` (fluxo); `reauth.js:20-85` | Testes `auth-v2-account-delete.test.js` (só-Google exige reauth) e `fix-u8-seguranca.test.js:389-449` (reauth por token de e-mail) |
| **SA3-02** — convite não travava `join` ao e-mail convidado | **CORRIGIDO** | `join` com `invite.email != null` exige sessão com esse e-mail → `403 invite_email_mismatch`, checado **antes e dentro** da transação `IMMEDIATE`; legado continua aberto | `join.route.js:51-61` e `:63-71`; erro `:110` | Testes `auth-v2-invites.test.js`, `join-portrait.test.js`, `fix-u8-seguranca` |
| **SA3-03** — abuso de convite (cooldown burlável / sem teto) | **CORRIGIDO** | Cooldown 60 s **persistido** por `(campanha, lower(email))` olhando `last_sent_at` de **todos** os status (revogar+recriar não burla) → `429` + `Retry-After`; teto diário 24 h móveis: 20 novos/campanha e 50/criador → `429` + `Retry-After`; sem migração nova | `invites.route.js:29-35` (constantes), `:192-208` (cooldown), `:223-248` (tetos), `:276-280` (429) | Teste `fix-u8-seguranca.test.js:507-632` |
| **SA3-04** — CR/LF no assunto do e-mail de convite | **CORRIGIDO** | `sanitizeHeaderValue` remove `\u0000-\u001f\u007f-\u009f` e colapsa espaços, aplicado no assunto do convite **e** no `mailer.send` (último ponto); Zod rejeita controles em nome de usuário (`setup`/`register`), nome de mesa (`campaigns` create/patch) e nome do `accept`; nome vindo do Google é sanitizado | `mail-templates.js:22-27`, `:184-188`; `mailer.js:97-105`; `auth.route.js:42-48`, `:117-124`; `campaigns.route.js:11-16`; `invites.route.js:48-53` | Teste `fix-u8-seguranca.test.js:634-694` |
| **SM-01** — `set-password` sem reautenticação | **CORRIGIDO (servidor) — UI PENDENTE** | `set-password` exige `credential` Google fresco ou `token` de confirmação por e-mail; sem isso → `401 reauth_required`; `409 password_set` segue antes; token de e-mail consumido **dentro** da transação e demais tokens revogados; sessões revogadas + sessão nova | `auth.route.js:94-98` (schema), `:699-711` (reauth), `:716-743` (transação/consumo); `reauth.js:20-97` | Testes `fix-u8-seguranca.test.js:451-505` e `auth-v2.test.js` (set-password sem reauth 401 / com credential 200) |

**Observações residuais (trade-offs aceitos, não são regressões):**
- `SA-02`, `SA-04` e a reauth por credencial usam estado **em memória** (instância única, como já documentado para SA-10): em multi-Machine/multi-processo o lockout por conta e a guarda de replay não são compartilhados. Compatível com o desenho atual (instância única); registrar se o app escalar.
- Lockout por conta permite **DoS de login** de um e-mail conhecido (10 falhas/15 min mantém `429`); é o custo padrão do freio por conta — aceito.
- O `nonce` do SA-04 é gerado/escolhido pelo cliente e enviado junto: protege contra mix-up/reuso simples, mas um token **ainda não usado** capturado continua utilizável uma vez até `exp`; a guarda de replay fecha o **reuso**. A defesa forte contra roubo de token segue sendo TLS/origem/CSP e a janela `exp`.

### 1.3 Polimentos (5 feitos + SM-03 feito; 4 documentados/adiados; SM-02 aberto no frontend)

| Achado | Status | Verificação | Evidência (`arquivo:linha`) |
|---|---|---|---|
| **SA-05** — CSP do GIS (`style-src` + `form-action`) | **CORRIGIDO** (não validado com Google real) | Header agora tem `style-src 'self' https://accounts.google.com/gsi/style` e `form-action 'self'`; nada mais mudou | `app.js:123-130`; teste `fix-u8-seguranca.test.js:697-708` |
| **SA-06** — `isOriginAllowed` aceitava Origin ausente | **CORRIGIDO** | `isOriginAllowed(request, config)` rejeita Origin ausente/vazio quando `config.nodeEnv === 'production'`; todas as chamadas das rotas passam `config` (auth, invites, join, account, password-change, test-support) | `auth.js:11-18`; `auth.route.js` (ex.: `:306,319,373,384,395,443,513,547,690`), `invites.route.js:461`, `join.route.js:46`, `account.route.js:77`, `password-change.route.js:40`, `test-support.route.js:31`; teste `:709-717` |
| **SA-07** — cookie sem `__Host-` / sem inatividade | **ADIADO (documentado)** | Decisão registrada: `__Host-` quebraria dev/test/e2e (`Secure` obrigatório; asserções usam `mestral_sid`); sessão mantém TTL absoluto 30 d | `contrato-auth.md:476`; `evidencia\pos-fase-b\fixs-u8.md:31` |
| **SA-08** — e-mail sem teto | **CORRIGIDO** | `.max(254)` no e-mail de login/register/forgot/resend/setup/convite/accept/account-delete | `auth.route.js:53`; `invites.route.js:35,37`; `account.route.js:24`; teste `:718-744` |
| **SA-09** — link base caindo em localhost em prod | **CORRIGIDO** | Em `NODE_ENV=production`, base `localhost/127.0.0.1/::1` (ou inválida) → `mailLinkBaseMisconfigured=true`, `emailEnabled=false` (`503 mail_unavailable`) e `config_warning` no boot | `config.js:127-144`; `app.js:217-219`; teste `:745-762` e `mailer.test.js` |
| **SA-10** — cooldown por e-mail em memória morre no restart | **FORA DE ESCOPO documentado** | Decisão mantida e registrada: janela de até 60 s aceita em instância única; multi-Machine exigirá bucket compartilhado | `contrato-auth.md:473`; `implementacao-backend.md:192`; `fixs-u8.md:28` |
| **SA-11** — `npm audit` server 2 moderate (`glob` via `@fastify/static`) | **FORA DE ESCOPO documentado** | Decisão mantida: sem `npm audit fix --force` (downgrade breaking); vetor prático baixo; acompanhar release | `contrato-auth.md:474`; `implementacao-backend.md:192`; `fixs-u8.md:29` |
| **SA2-02** — `/api/auth/setup` reabre após excluir o último usuário | **FORA DE ESCOPO documentado** | Decisão mantida (bootstrap por desenho); para instância pública exige decisão do dono (token de bootstrap/desligar setup) | `contrato-auth.md:475`; `implementacao-backend.md:192`; `fixs-u8.md:30` |
| **SM-02** — `voltarSeguro` aceita `..`/`%5C` | **AINDA ABERTO (frontend, fora do destino do FIX-S)** | `app\web\src\auth\voltar.js` continua sem decodificar/rejeitar `..`/`%5C` (mesma implementação do U8). Sem impacto de redirect hoje (só `pushState`/`<a href>` same-origin), mas é o único achado do U8 sem correção | `app\web\src\auth\voltar.js:10-25`; `fixs-u8.md:32`; `contrato-auth.md:477` |
| **SM-03** — `transfer-gm`/exclusão dependiam de processo único | **CORRIGIDO** | `assertGmInTransaction` relê `role='gm'` **dentro** da transação `IMMEDIATE` em `DELETE /campaigns/:id`, `DELETE …/members/:userId` e `transfer-gm` (não-membro → 404, não-GM → 403) | `campaigns.route.js:18-28`, `:202`, `:245`, `:283`; teste `:763-...` |

---

## 2 · Veredito de segurança do auth v2 pós-FIX-S

### 2.1 Veredito

**APROVADO para uso compartilhado** (código de servidor no HEAD `c933ae7`).

- Os **2 bloqueadores** do U8 estão fechados e comprovados por probe próprio (SA-01 → login com senha do registrante **401**; SA3-01 → convite só aceita o e-mail convidado, **403 `invite_email_mismatch`**, zero usuário criado).
- Os **8 atritos** estão corrigidos no servidor (SA-02, SA-03, SA-04, SA2-01, SA3-02, SA3-03, SA3-04, SM-01), com testes permanentes (17 casos em `fix-u8-seguranca.test.js`) e suíte completa verde **171/171**.
- Os polimentos SA-05/06/08/09 e SM-03 foram aplicados; SA-10, SA-11 e SA2-02 ficaram **documentados**; SA-07 ficou adiado/documentado.
- **Ressalva de escopo:** não há validação com Google real/Resend real (§3.2) e faltam itens de **UI** (§2.2) para completar os fluxos de conta só-Google e endurecer o login Google. Essas pendências **não reabrem** SA-01/SA3-01 e não são bloqueadores de segurança no servidor; são requisitos do card de frontend.

### 2.2 Itens que ainda dependem da UI (lista curta para o card do frontend)

1. **SA-04 (nonce + credencial fresca):** em `web/src/auth/gsi.js` (`initialize`, hoje sem `nonce`) gerar `nonce` aleatório por tentativa, passá-lo em `google.accounts.id.initialize({ nonce })` e enviar o mesmo `nonce` em `POST /api/auth/google` (`web/src/screens/Auth.jsx:68` hoje envia só `{credential}`). Pedir credencial nova do GIS para cada ação sensível.
2. **SA2-01 (exclusão de conta só-Google):** em `web/src/screens/Conta.jsx:317-347` (hoje envia `email` digitado) reabrir o prompt GIS e enviar `credential` em `POST /api/auth/account/delete`; alternativa: fluxo por e-mail (`forgot-password` → token) e enviar `token`. Tratar `401 reauth_required`.
3. **SM-01 (`/conta/definir-senha`):** em `web/src/screens/Conta.jsx:168` (hoje `post('/api/auth/set-password', { newPassword })`) pedir credencial Google fresca (`credential`) para conta Google, ou orientar o fluxo por e-mail (`forgot-password` → `/redefinir-senha` / `token`); tratar `401 reauth_required`.
4. **SA3-01 + SA-01 (UX de convite/cadastro):** o `accept` por convite com e-mail cria conta **pendente**, envia `verify_email` e ainda emite sessão; ao confirmar o e-mail a senha escolhida no aceite é zerada (`hasPassword:false`). A UI deve avisar para confirmar o e-mail e, depois, para **definir a senha** (fluxo de e-mail/reauth) e tratar `403 email_not_verified` no login.
5. **SA3-02:** exibir `403 invite_email_mismatch` na tela de convite/join (`web/src/screens/Publicas.jsx:128-170` hoje só avisa `sessionEmailMatches` e deixa clicar; o botão passará a receber 403).
6. **SM-02:** corrigir `web/src/auth/voltar.js` (`voltarSeguro`) — decodificar uma vez e rejeitar `..` como segmento, `%5C`/`%2F` e `\\`.

> Observação: `App/web/src/api.js` ainda não mapeia `reauth_required` nem `invite_email_mismatch` (grep em `app\web\src` não encontra os códigos); incluir mensagens amigáveis no card de frontend.

---

## 3 · HEAD, testes e o que não verifiquei

### 3.1 HEAD e execução

- **HEAD revisado:** `c933ae794c8b6fb8214b9cbb9ef434ab62602686` (`c933ae7`, `fix(server): correcoes de seguranca do auth v2 (SA-01, SA3-01, atritos)`).
- **Diagnóstico da árvore:** durante a revisão o **FIX-W1 (`t_dd763e92`)** passou a modificar `app\server\src\auth-tokens.js`, `app\server\src\routes\auth.route.js` e `app\server\test\contrato-rotas.test.js` (05:11Z). Nenhum desses arquivos foi tocado por mim; os achados e linhas acima são do commit `c933ae7`. O diff do FIX-W1 **não** foi revisado.
- **`cd app\server && npm test`:** **28 arquivos · 171/171 testes** (Vitest 5.1.2, 7,54 s; 02:10:49 local). Inclui `fix-u8-seguranca.test.js` (novo, 17 casos) e suítes herdadas ajustadas.
- **Probe próprio (real, `app.inject` sobre o app real; verificador Google falso controlado):**
  - **P1** (SA-01 via `verify-email`): `register 202 · verify 200 · verifiedAtSet true · passwordHashNull true · login com senha do registrante 401 invalid_credentials`.
  - **P2** (SA-01 via vínculo Google): `register 202 · google 200 {created:false, linked:true, hasPassword:false} · verifiedAtSet true · passwordHashNull true · login 401 invalid_credentials`.
  - **P3** (SA3-01): `invite 201 · accept outro@ 403 invite_email_mismatch · usuários criados 0 · accept convidado@ 201 · verified null · verify_email enviado · login antes de verificar 403 email_not_verified · legado (email NULL) 201 e verificado true`.
  - **P4** (SA-04): `mesma credencial 2× 200/401 google_token_invalid · 1 sessão criada · nonce divergente 401 · nonce igual 200`.
  - **Accept/sessão:** `accept 201` seta cookie; `GET /api/auth/me` **200** e `GET /api/campaigns` **200** com `email_verified_at = NULL`; depois de `verify-email`, `password_hash = NULL` e `login` com a senha escolhida no accept → **401** (ver observação §1.1).

### 3.2 O que não verifiquei

| Item | Por quê |
|---|---|
| ID token **real** do Google + JWKS de produção em navegador real | sem credenciais/consentimento Google; a criptografia está em `google-auth.test.js` (RSA/JWKS falsos) e a rota foi exercitada com verificador falso |
| Envio **real** pelo Resend (sanitização de `subject` no provedor, entrega/SPF/DKIM) | sem `RESEND_API_KEY`; SA3-04 foi verificado em código + testes de unidade/rota |
| CSP com o script real do GIS (One Tap/prompt, `style-src gsi/style`) | depende de rede/Google real (SA-05 segue "não validado com Google real") |
| `npm audit` pós-FIX-S | FIX-S não mudou `package.json`/lockfile; o resultado do U8 (server 2 moderate `glob` via `@fastify/static`, web 0) foi apenas herdado/documentado (SA-11) |
| Multi-Machine/multi-processo (lockout SA-02, guarda de replay SA-04, cooldown em memória) | instância única por desenho; ressalva registrada em §1.2 |
| `app\e2e` (Playwright) e fluxo de UI pós-FIX-S | frontend não foi alterado pelo FIX-S; e2e não foi re-rodado aqui |
| Diff do **FIX-W1** em `app\server\` | card em andamento; fora do objeto desta reverificação |
| SAST/DAST/fuzzing de JWT | fora do escopo (leitura de código + probe + suítes) |

---

## 4 · Publicação

- Destino: `app\docs\fase-b\auth-v2\seguranca-auth-fixs.md` (este arquivo).
- Commit local (**sem push**): `docs(security): reverificacao do FIX-S`.
- Nenhum arquivo de código, teste, `app\web\` ou do FIX-W1 foi modificado por esta revisão.

## SOURCES (navegação)

- `app\docs\fase-b\auth-v2\seguranca-auth.md` — parecer U8 (achados SA-01…SA-11, SA2-01/02, SA3-01…04, SM-01…03; cabeçalho/§1.1–1.14/§2).
- `evidencia\pos-fase-b\fixs-u8.md` — evidência do FIX-S (correções, testes, pendências de UI).
- `app\docs\fase-b\auth-v2\contrato-auth.md:452-477` — emendas FIX-S e decisões (SA-10/SA-11/SA2-02/SA-07/SM-02).
- `app\docs\fase-b\auth-v2\implementacao-backend.md:171-198` — §8 FIX-S e resultado de testes.
- `app\server\src\routes\auth.route.js` (HEAD `c933ae7`) — SA-01 (`:394-439`, `:610-616`, `:643-650`), SA-02 (`:155-189`, `:331-345`), SA-04 (`:85-90`, `:568-589`), SM-01 (`:94-98`, `:689-752`), SA3-04 (`:42-48`, `:119-124`), SA-08 (`:53`).
- `app\server\src\routes\invites.route.js` — SA3-01 (`:46-55`, `:460-540`), SA3-03 (`:29-35`, `:192-248`, `:276-280`).
- `app\server\src\routes\join.route.js` — SA3-02 (`:51-71`, `:110`).
- `app\server\src\routes\account.route.js` — SA2-01 (`:21-28`, `:90-117`); `app\server\src\reauth.js:20-97`.
- `app\server\src\google-auth.js:190-240` — `createGoogleReplayGuard`; `app\server\src\app.js:123-130`, `:211-219`, `:379-388`.
- `app\server\src\routes\password-change.route.js:25-45`, `:57-59`; `app\server\src\auth.js:11-18`, `:229-247`.
- `app\server\src\routes\campaigns.route.js:11-28`, `:202`, `:245`, `:283`; `app\server\src\mail-templates.js:22-27`, `:184-188`; `app\server\src\mailer.js:97-105`; `app\server\src\config.js:127-144`.
- `app\server\test\fix-u8-seguranca.test.js` (17 casos) e suítes ajustadas (`auth-v2*.test.js`, `join-portrait.test.js`, `mailer.test.js`, `routes-coverage.test.js`, `correcoes-seguranca.test.js`, `contrato-rotas.test.js`).
- `app\web\src\auth\gsi.js:71-89`, `app\web\src\auth\voltar.js:10-25`, `app\web\src\screens\Auth.jsx:65-70`, `app\web\src\screens\Conta.jsx:155-178,310-366`, `app\web\src\screens\Publicas.jsx:128-170`, `app\web\src\api.js:45-61` — estado atual do frontend (pendências de UI).
- `%LOCALAPPDATA%\hermes\profiles\security-engineer\cache\scratch\r11-probe\{probe.mjs,probe-accept.mjs}` — probes executados.
