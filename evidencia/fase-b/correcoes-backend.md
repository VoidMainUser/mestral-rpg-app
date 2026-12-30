# Correções de backend — achados do QA (B4), segurança (B5) e gate final (B6)

- **Card:** BF · **Data:** 2026-12-29 · **Workspace:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven`
- **Escopo:** `app\server\` + docs em `app\docs\fase-b\` + `decisoes\ADR-0011` (só texto do reset) + este arquivo. `app\web\` **não** foi tocado (card FF). Original `mestral-rpg-app` não foi lido.
- **Baseline (re-executado por mim antes de editar):** `cd app\server && npm test` → **17 arquivos · 98/98 testes verdes** (3,29 s).
- **Depois:** `cd app\server && npm test` → **18 arquivos · 105/105 testes verdes** (3,45 s).
- **Smoke real:** `cd app && npm run smoke` → `PASS health inicial schemaVersion=013-death-save-events.sql` · `PASS setup 201` · `PASS campanha 201` · `PASS WS subscribe` · `PASS rolagem 1d20` · **SMOKE OK**.

---

## 1 · Tabela de achados (R2-*, S-*, F*)

| Achado (ID, classe) | O que mudou | Arquivo / trecho | Como verificar (teste) | Status |
|---|---|---|---|---|
| **R2-01 / S-01** (Bloqueador) — reset delegado permite tomada de conta global | Removidas as 2 rotas de reset delegado (`POST …/members/:userId/password-reset` e `POST /api/auth/password-reset`) e o módulo `password-reset.js`/tabela viva do fluxo. Nova `POST /api/auth/change-password`: autenticada, `Origin` verificado, `currentPassword` + `newPassword` (Zod estrito), senha atual errada → `401 invalid_credentials`, sucesso → revoga **todas** as sessões do usuário e abre nova (cookie), 120/min na família sensível. Nenhum ator gera/consome código de terceiro. | `app/server/src/routes/password-change.route.js` (novo); `src/auth.js` (`changePassword`); `src/write-limit.js` (`sensitiveFamily` → `password`); removidos `src/password-reset.js`, `src/routes/password-reset.route.js` | `test/routes-coverage.test.js` › «troca de senha autenticada (S-01)» (401 sem sessão, 401 atual errada, 400 extra, 200+cookie, sessões antigas 401, login antigo 401 / novo 200, rotas antigas 404); `test/contrato-rotas.test.js` (75 rotas) | **Corrigido** |
| **R2-02 / F7** (Bloqueador) — export com `death_save` não reimporta | Incluído `death_save` no enum de `events.type` do schema de import e validação do payload mínimo (`characterId`, `characterName`, `outcome`) via `superRefine`. Export→import round-trip com evento de morte passa (201) e preserva o payload; payload inválido → 400. | `app/server/src/transfer/schema.js` (`eventSchema`) | `test/export-import.test.js` › «F7/BF: export com evento death_save reimporta (201) e payload invalido → 400» | **Corrigido** |
| **R2-03** (Bloqueador) — F1–F4 sem evidência e2e válida (harness) | Fora do escopo de backend: servidor já entrega sussurro/handout/nota pública/NPC (probes do B6 + testes de audiência); correção é do harness/`app/web` no card **FF**. | — | — | **Pendente (FF)** |
| **R2-04 / S-03** (Atrito) — idempotência sem escopo de dono | `POST /api/campaigns` grava a chave derivada `campaign-<userId>-<requestId>` (via `scopedRequestId`) e consulta com `JOIN memberships` do chamador; colisão de índice tratada como retry do próprio dono. `POST /api/campaigns/import`: dedupe por `requestId` escopado + `JOIN memberships`; `findImportedCampaign(db, key, userId)` também exige membership. Equivalente ao índice composto sem migração nova (justificado abaixo). | `app/server/src/request-id.js` (`scopedRequestId`); `src/routes/campaigns.route.js` (`POST /api/campaigns`); `src/routes/transfer.route.js` (`requestId`/`findImportedCampaign`); `src/transfer/import.js` (`findImportedCampaign`) | `test/routes-coverage.test.js` › «idempotencia de campanha escopada ao dono (S-03)» (dois usuários com o mesmo `requestId` criam campanhas distintas; import com `x-request-id` alheio devolve 201 e nunca a campanha do outro; dedupe só devolve a campanha do próprio) | **Corrigido** |
| **R2-05 / S-04** (Atrito) — import cria membership por e-mail sem consentimento + oráculo | Import deixou de inserir memberships a partir de `members[]`; o importador é o único GM e assume os personagens (`ownerEmail` só mapeia o próprio importador). `summary.members` = `0` sempre e novo `membersIgnored` = total do arquivo, sem distinguir e-mails existentes. | `app/server/src/transfer/import.js` (bloco de memberships removido; `summary`) | `test/export-import.test.js` › asserts do teste de import (`p1` não vira membro, único membership é o importador, `summary.members === 0`, `membersIgnored`, owner dos personagens é o importador) | **Corrigido** |
| **R2-06 / S-02** (Atrito) — outbox global sem escopo de conta | Fora do escopo de backend (`app/web/src/outbox.js`, `AuthContext.jsx`, `CampaignContext.jsx`) → card **FF**. | — | — | **Pendente (FF)** |
| **R2-07 / S-05** (Atrito) — `/api/health` e `/api/metrics` públicos executam I/O/lock por chamada sem limite | `computeHealth` cacheado por instância/app (padrão 5 s, configurável por `HEALTH_CACHE_MS`, `0` desliga). `write-limit.js` aplica cota por IP também nos GETs de sonda: 120/min (`PROBE_RATE_LIMIT_PER_IP`), 429 + `Retry-After`. | `app/server/src/routes/health.route.js` (`currentHealth`); `src/write-limit.js` (`isProbeRead`, `probeLimiter`, `checkIp`); `src/config.js` (`healthCacheMs`, `probeRateLimit*`) | `test/correcoes-seguranca.test.js` › «cacheia o probe de escrita e aplica 429 + Retry-After…» (muda o banco e o valor cacheado permanece; 5ª chamada 429; outro IP 200) e «HEALTH_CACHE_MS=0 desliga o cache» | **Corrigido** |
| **R2-08 / S-06** (Atrito) — sem teto de sockets WS por usuário/IP | Handshake conta sockets ativos por usuário (teto 5) e por IP (teto 50); excedente fecha com **4408 `too_many_connections`** (log `ws_connection_rejected`). Liberou ao fechar, volta a aceitar. | `app/server/src/ws.js` (`DEFAULT_MAX_SOCKETS_*`, bloco no `connection`) | `test/ws.test.js` › «S-06/BF: teto de sockets por usuario no handshake (6o fecha 4408; libera ao fechar)» | **Corrigido** |
| **R2-09 / F6** (Atrito) — Esc não devolve foco | Fora do escopo de backend (`app/web/src/components/ui.jsx`) → card **FF**. | — | — | **Pendente (FF)** |
| **R2-10** (Atrito) — prova e2e do turno do caído não-determinística | Fora do escopo de backend: servidor provado por API/testes (`combat-death.test.js`, `ws.test.js` `death_save`); harness é do card **FF**. | — | — | **Pendente (FF)** |
| **R2-11 / S-08** (Polimento) — docs dizem «6 chars», implementação emitia 43 | Com S-01 o token/código de reset deixou de existir. Contrato, arquitetura e ADR-0011 atualizados: sem «6 chars», fluxo = `change-password` autenticado; nota explícita da implementação antiga (43 chars) e remoção das rotas. | `app/docs/fase-b/contrato-api.md` (§1, §2.1, §2.17, §6, §8); `app/docs/fase-b/arquitetura.md` (tabela de sessão, CSRF, cache, limites); `decisoes/ADR-0011-sessao-auth.md` (itens 3 e alternativas) | Revisão textual (grep `6 chars`/`password-reset` nesta data: só restam referências históricas marcadas no apêndice de segurança) | **Corrigido** |
| **R2-12 / S-09** (Polimento) — Zod não-estrito aceita chave extra | Todos os `z.object` restantes das rotas viraram `z.strictObject` (`setup`, `login`, `campaigns` create/patch, `characters` create/patch, `events` message/whisper, `invites` create/accept) + o novo `change-password`. Chave extra → `400 invalid_input` como promete o contrato §1. | `src/routes/auth.route.js`, `campaigns.route.js`, `characters.route.js`, `events.route.js`, `invites.route.js`, `password-change.route.js` | `test/correcoes-seguranca.test.js` › «setup, login, campanha, PATCH, mensagem, convite e aceite são estritos»; `test/routes-coverage.test.js` (change-password com chave extra → 400) | **Corrigido** |
| **R2-13 / S-10** (Polimento) — import resolve retrato por fingerprint global | Lookup de upload restrito a `created_by = importador` **ou** campanha em que o importador é GM (`EXISTS memberships`). Quem não é GM/criador não copia o arquivo; o GM dono do export continua resolvendo o retrato. | `app/server/src/transfer/import.js` (`findUploadByFingerprint`) | `test/export-import.test.js` › «S-10/BF: import só resolve retrato de upload de campanha em que o importador é GM/criador» (ladrão: `portraits: 0` e `portrait_upload_id NULL`; GM dono: `portraits: 1`) | **Corrigido** |
| **R2-14 / S-07** (Polimento) — cache do SW/objetos no 401 + escopo `anon` | Fora do escopo de backend (`app/web`) → card **FF**. | — | — | **Pendente (FF)** |
| **R2-15** (Polimento) — contraste do nome de participante no 360 | Fora do escopo de backend (`app/web`) → card **FF**. | — | — | **Pendente (FF)** |
| **R2-16** (Polimento) — resumo contraditório da `paridade-final.md` | Frase-resumo corrigida para a contagem fina única (`OK 13 · PARCIAL 5 · FALHA 4 · SEM TESTE 1`); base/contagem de rotas e testes atualizadas pós-BF (75 rotas, 105 testes); linhas 1 e 15 anotadas com a correção de servidor. | `app/docs/fase-b/paridade-final.md` | Revisão textual | **Corrigido** |
| **R2-17** (Polimento) — chunk JS > 500 kB | Fora do escopo de backend (`app/web`) → card **FF**. | — | — | **Pendente (FF)** |
| **F7 (B4)** — reimport com `death_save` → 400 | Mesmo achado de R2-02: corrigido e coberto por round-trip export→import. | `transfer/schema.js` | `test/export-import.test.js` (F7/BF) | **Corrigido** |
| **F1–F4 / F5 (B4)** — sussurro/handout/Caderno/NPC/turno do caído no e2e | Servidor provado (testes de audiência/WS/combate); falhas de harness/UI são do card **FF**. | `evidencia/fase-b/resumo-validacao.md` (nota F7) | — | **Pendente (FF)** |

**Contagem:** 10 corrigidos (`R2-01`, `R2-02`, `R2-04`, `R2-05`, `R2-07`, `R2-08`, `R2-11`, `R2-12`, `R2-13`, `R2-16`) · 0 justificados/recusados · 7 pendentes de escopo frontend (`R2-03`, `R2-06`, `R2-09`, `R2-10`, `R2-14`, `R2-15`, `R2-17`) — todos no card **FF**.
**Nenhum Bloqueador/Atrito de backend ficou aberto.**

---

## 2 · Equivalentes justificados (desvios aceitáveis da sugestão literal)

1. **S-01 — fluxo escolhido:** a sugestão previa `change-password` autenticado **ou** confirmação na sessão do alvo. Escolhi `POST /api/auth/change-password` com senha atual, removendo as rotas antigas: fecha o vetor de tomada de conta (quem gera nunca consome; não há mais geração) e dispensa token/código (também resolve S-08). Custo: a UI `/redefinir-senha` precisa migrar para o fluxo autenticado no card FF (registrado no contrato §2.17 e na nota do backend).
2. **S-03 — sem migração nova:** em vez de trocar o índice único global de `010-request-idempotency.sql` por `(dono, request_id)`, a chave gravada em `campaigns.request_id` passou a ser derivada de `(escopo, dono, requestId)` (`campaign-<userId>-<requestId>`) e as consultas fazem `JOIN memberships`. Efeito equivalente ao índice composto (um dono não colide nem lê a chave do outro), preservando as migrações 001–013 intactas e a chave `import-<sha256>` (que já inclui o importador).
3. **S-05 — cache + cota em vez de remover o probe:** mantive o probe de escrita do health (ainda detecta volume RO/cheio), mas com cache de 5 s por instância e cota 120/min por IP; os metadados continuam os mesmos (risco de informação já aceito no B5 §5).
4. **S-06 — rejeitar o novo em vez de derrubar o mais antigo:** ao exceder 5 sockets/usuário ou 50/IP, o handshake novo fecha com 4408 e as sessões legítimas já abertas permanecem (mais seguro contra um cliente malicioso derrubar a mesa).
5. **S-04 — personagens de terceiros:** o importador assume a propriedade dos personagens cujo `ownerEmail` não é o dele (não há outro membro no import); não existe membership implicada.

---

## 3 · Mudanças de contrato visíveis para o FF (frontend)

- **Rotas removidas:** `POST /api/campaigns/:campaignId/members/:userId/password-reset` e `POST /api/auth/password-reset` (não existem mais → 404).
- **Rota nova:** `POST /api/auth/change-password` (auth + Origin) com corpo estrito `{ currentPassword, newPassword }` → `200 { user }` + `Set-Cookie` novo; `401 invalid_credentials` se a senha atual não confere; revoga todas as sessões antigas do usuário. Total de rotas: **75** (`contrato-api.md` atualizado). A tela `/redefinir-senha` e o bloco de reset em `Campanha.jsx`/`Publicas.jsx` precisam ser reescopados para troca autenticada (e o código de erro `reset_invalid` não é mais emitido pelo servidor).
- **Import (`summary`):** `summary.members` agora é sempre `0`; `summary.membersIgnored` = quantos membros o arquivo listava. O import não adiciona mais ninguém à campanha (convite/join é a única porta).
- **WS:** novo close **4408 `too_many_connections`** acima de 5 sockets/usuário ou 50/IP.
- **Health/metrics:** `429 too_many_requests` + `Retry-After` acima de 120/min por IP; health pode refletir até 5 s atrás.
- **Docs atualizados:** `contrato-api.md`, `arquitetura.md`, `implementacao-servidor.md`, `seguranca.md` (§8), `paridade-final.md`, `decisoes/ADR-0011-sessao-auth.md`, `evidencia/fase-b/resumo-validacao.md` (nota F7).

---

## 4 · Arquivos tocados

**Servidor (código):** `src/routes/password-change.route.js` (novo), `src/auth.js`, `src/request-id.js`, `src/routes/campaigns.route.js`, `src/routes/transfer.route.js`, `src/transfer/import.js`, `src/transfer/schema.js`, `src/routes/health.route.js`, `src/write-limit.js`, `src/config.js`, `src/ws.js`, `src/routes/auth.route.js`, `src/routes/characters.route.js`, `src/routes/events.route.js`, `src/routes/invites.route.js`; removidos `src/password-reset.js`, `src/routes/password-reset.route.js`.
**Testes:** `test/routes-coverage.test.js`, `test/export-import.test.js`, `test/ws.test.js`, `test/contrato-rotas.test.js`, `test/authorization-audience.test.js`, `test/correcoes-seguranca.test.js` (novo).
**Docs/evidência:** `app/docs/fase-b/{contrato-api,arquitetura,implementacao-servidor,seguranca,paridade-final}.md`, `decisoes/ADR-0011-sessao-auth.md`, `evidencia/fase-b/resumo-validacao.md`, `evidencia/fase-b/correcoes-backend.md`.

## 5 · O que não foi rodado

- `app\web` (`npm test`/`npm run build`) e navegador: fora do escopo do BF (card FF).
- `npm audit`: não reexecutado (resultado do B5 permanece; sem mudança de dependências).
- Testes dinâmicos de flood HTTP/WS contra instância de produção: limites exercitados por `app.inject` (health 429) e sockets reais (WS 4408) em testes.
