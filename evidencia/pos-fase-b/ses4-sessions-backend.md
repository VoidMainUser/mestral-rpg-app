# Evidência — SES4 · Backend das sessões ativas (listar, revogar uma, revogar as outras, user_agent/last_seen)

**Card:** SES4 (`t_b199ff1e`) · **Data:** 01/01/2027
**Fonte:** `ux\28-sessions\02-analysis\01-onde-vive-ia-e-mapa-telas.md` §3–§4, `06-criterios-aceite-ses.md` (SES-32…SES-42), `07-decisoes-abertas.md` (DS-01/02/03/05/07), `08-privacidade-lgpd-e-nota-adr.md` §2, `09-handoff-ses2-ses3-ses4-ses5.md` §3–§4 + revisão `ux\23-revisoes\R21-SES1-sessions-ux.md` (REV26-03, REV26-10, REV26-13). Handoffs dos pais: SES1 (`t_344dc419`) e PU4 (`t_7df68e5c`, próximo nº de migração = 017).
**DESTINO editado:** `app\server\migrations\017-sessions-user-agent.sql` (novo) · `app\server\src\session-label.js` (novo) · `app\server\src\routes\sessions-auth.route.js` (novo) · `app\server\src\auth.js` · `app\server\src\routes\auth.route.js` · `app\server\src\routes\invites.route.js` · `app\server\src\routes\password-change.route.js` · `app\server\test\sessions-label.test.js` (novo) · `app\server\test\sessions-auth.test.js` (novo) · `app\server\test\migrations.test.js` · `app\server\test\contrato-rotas.test.js` · `app\server\test\auth-security.test.js` / `backup-restore.test.js` / `correcoes-seguranca.test.js` (só o literal do schema mais recente `016-push.sql` → `017-sessions-user-agent.sql`) · `app\docs\fase-b\contrato-api.md` (§1, §6, §8, **§12 novo**, SOURCES) · `app\docs\fase-b\auth-v2\contrato-auth.md` (§1.1 e §2.1: A18–A20) · este arquivo.
**Não tocado:** `app\web\` (é o SES5), `app\e2e\`, `ux\`, `web\` do original (somente leitura), `decisoes\` (nota de ADR fica para o arquiteto — §8 aqui). Sem `kanban_create`; **commits locais, sem push**; nenhum segredo/PII nos logs ou no diff.

## 1 · Migração `017-sessions-user-agent.sql` (nº livre depois de `016-push.sql`)

```sql
ALTER TABLE sessions ADD COLUMN user_agent TEXT NULL;
```

- **Aditiva**, sem default, **sem tocar dados antigos** (linhas legadas ficam `user_agent NULL` e continuam válidas: a API responde «Aparelho desconhecido» e elas seguem revogáveis).
- **Idempotência:** o runner (`db.js`) registra em `schema_migrations` e não reaplica; `ALTER TABLE ADD COLUMN` roda uma única vez por banco (mesmo padrão de `015-roll-label.sql`). Teste: `migrations.test.js` → «017 sobre banco ja migrado ate 016 COM SESSOES» (coluna `TEXT`, `notnull=0`, lista fechada de colunas de `sessions`, dado antigo intacto, `migrate()` de novo é no-op).
- **Sem coluna de IP/localização** (DS-02 / SES-34): as colunas de `sessions` ficam exatamente `[id, user_id, token_hash, created_at, expires_at, last_seen_at, revoked_at, user_agent]` — assert no teste.
- `created_at`, `expires_at`, `last_seen_at`, `revoked_at` já existiam desde `001-init.sql`; nenhum índice novo (a lista usa `idx_sessions_user`); `purgeSessions` (housekeeping, 7 dias) e a cascata de exclusão de conta inalterados.

## 2 · Rotas novas — 3 (`src\routes\sessions-auth.route.js`; **não** é `sessions.route.js`, que é de sessões de campanha)

| Método | Caminho | Pedido | Sucesso | Erros |
|---|---|---|---|---|
| GET | `/api/auth/sessions` | — | `200 { sessions: [{ id, atual, aparelho, navegador, sistema, rotulo, criadaEm, ultimoUsoEm }], total }` | `401`, `5xx` |
| DELETE | `/api/auth/sessions/:id` | — | `204` vazio (idempotente: já revogada / expirada do próprio usuário → `204`) | `400 invalid_input` (`:id` não uuid) · `401` · `404 not_found` (inexistente **ou** alheio) · `409 current_session` · `429` |
| POST | `/api/auth/sessions/revoke-others` | `{}` estrito (campo extra → `400`; corpo ausente ≡ `{}`) | `200 { revogadas: N }` | `400`, `401`, `429`, `5xx` |

- Todas `requireAuth`; `Origin` nas escritas pelo hook global (`app.js`); `403` não existe nestas rotas (sem `:campaignId`).
- **Escopo do próprio usuário:** `listUserSessions` / `revokeUserSession` / `revokeOtherUserSessions` (`src\auth.js`) filtram por `user_id = request.user.id`. Id de outro usuário em `DELETE` → `404 not_found` **idêntico** a id inexistente (sem oráculo). `revoke-others` só toca linhas do próprio usuário.
- **Lista:** `WHERE user_id = ? AND revoked_at IS NULL AND expires_at > now ORDER BY (id = atual) DESC, last_seen_at DESC, created_at DESC, id ASC`; `total = sessions.length` (a atual sempre existe → nunca `0`). `atual = (id === request.user.sessionId)`; exatamente uma linha `true`.
- **`DELETE`:** `:id === sessionId` atual → `409 { error: 'current_session' }` **sem revogar nada**; senão `UPDATE … SET revoked_at = ? WHERE id = ? AND user_id = ? AND revoked_at IS NULL`; `changes = 0` + linha do próprio → `204` (idempotente); `changes = 0` + inexistente/alheia → `404`.
- **`revoke-others`:** `UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL AND expires_at > ? AND id != ?` (atual) → `revogadas = changes`. **Não** usa `revokeAllSessions` (que derruba a atual e segue sendo o caminho de troca/definição de senha e reset). Já revogadas/expiradas não contam; repetir devolve `{ revogadas: 0 }`.
- **Efeito:** sessão revogada deixa de autenticar em **qualquer** rota (`getSessionUser` exige `revoked_at IS NULL AND expires_at > now` → `401 unauthorized`); WS já fecha `4401 session_revoked` no próximo publish (inalterado). `POST /api/auth/logout` continua revogando só a sessão do cookie (SES-32 testado).
- **Rate limit (decisão):** `DELETE` e `POST` caem no **balde geral de escrita** de `requireAuth` (`checkWrite`: 300/min/usuário, 600/min/IP); **não** entram em `sensitiveFamily` (`write-limit.js` intocado — não é credencial); `GET` não passa por `checkWrite`. Nenhum limitador próprio novo. `429 { error: 'too_many_requests' }` + `Retry-After` (header já no `requireAuth`). Verificado com `WRITE_RATE_LIMIT_PER_USER=3`: 3 escritas → 204, a 4ª → 429 com `Retry-After ≥ 1`; GETs seguem 200.
- **`request.user.sessionId`:** `getSessionUser` passa a devolver `sessionId` (já era selecionado e descartado). **Não** sai em resposta: `/api/auth/me` segue `{ id, email, name, hasPassword, hasGoogle }` (assert no teste) e `publicUser` não mudou.

## 3 · Decisões registradas (o que a UX deixava em aberto)

| Tema | Decisão | Por quê / onde |
|---|---|---|
| `user_agent` (DS-01) | **Guardado** em `sessions.user_agent` (TEXT NULL), ≤ **256** code points, sanitizado | SES1 fechou com `bloqueador: 0` e marcou DS-01 como recomendação «sim» com a UI caindo no fallback se o dono recusar; a coluna é nullable, então desligá-la depois é só parar de gravar (nada quebra) |
| Sanitização do UA | remove C0/DEL/C1, U+2028/2029, zero-width (U+200B–U+200F), bidi (U+202A–U+202E, U+2066–U+2069), BOM; colapsa espaços; trunca em 256 **code points** (não parte par surrogate; `String.isWellFormed()` testado) | mesmo conjunto invisível do RL1/FIX-RL; armazenar texto limpo é defesa em profundidade (não sai da API) |
| IP / localização (DS-02) | **Não** guardar, nenhuma coluna criada | SES1/UX + minimização LGPD (`08` §2) |
| `last_seen_at` (REV26-03) | Histerese de **5 min** mantida (`LAST_SEEN_TOUCH_INTERVAL_MS`, em `getSessionUser`); **`GET /api/auth/sessions` não escreve** `last_seen_at` | leitura não escreve; `ultimoUsoEm` é aproximado e a tela traz a nota «O último uso é atualizado a cada 5 minutos.» (SES-46) |
| Derivação do rótulo (REV26-10) | `sistema` desconhecido → `null` (nunca `'Outro'`); Android sem `Mobile`/`Mobi` → `aparelho:'tablet'`; `navegador:'Outro'` → `rotulo:'Aparelho desconhecido'` (nunca «Outro · X»); `rotulo` pode ser só `'{navegador}'`; UA nulo/vazio → `{ aparelho:'desconhecido', navegador:null, sistema:null, rotulo:'Aparelho desconhecido' }` | SES-35 admite só as 3 formas de rótulo; o UA bruto nunca sai |
| Lista longa (DS-07) | **Sem truncar** no v1 (a lista devolve todas as ativas) | volume real baixo (1 sessão por login); a UI não precisa de «Mostrando as N mais recentes» |
| Corpo ausente no `revoke-others` | Aceito como `{}` (o contrato manda `{}`; chave extra → 400) | robustez; não relaxa o `.strict()` |
| TTL | Inalterado (30 d fixo, sem expiração deslizante) | ADR-0011 §1; fora do escopo |
| Limpeza | Inalterada: `purgeSessions` do housekeeping (7 d para revogadas/expiradas) | `08` §8 já fala «até 7 dias» com base nisso; `user_agent` herda a retenção da linha |

## 4 · Metadados de aparelho — `src\session-label.js` (puro, sem banco)

`rotuloDeSessao(ua)` → `{ aparelho, navegador, sistema, rotulo }`; `sanitizeUserAgent(raw)` → `string ≤ 256 | null`; helpers `derivarAparelho/derivarNavegador/derivarSistema` exportados.
- `navegador` (ordem): Edge `Edg/` → Opera `OPR/` → Samsung `SamsungBrowser` → Firefox `Firefox/`|`FxiOS` → Chrome `Chrome/`|`CriOS` → Safari `Safari/` + `Version/` sem `Chrome` → `Outro`; UA ausente → `null`.
- `sistema` (ordem): Android → iOS (iPhone/iPod) → iPadOS (iPad) → Windows → macOS (Macintosh) → Linux → `null`.
- `aparelho`: iPad/`Tablet` → tablet; iPhone/iPod → celular; Android **com** `Mobile`/`Mobi` → celular; Android **sem** → tablet; `Mobi` genérico → celular; Windows/Macintosh/X11/Linux → computador; senão `desconhecido`.
- `rotulo`: `'{navegador} · {sistema}'` | `'{navegador}'` | `'Aparelho desconhecido'` (UA nulo ou navegador `Outro`).
- **Origem do UA nas 7 chamadas de `createSession`** (`uaDaRequisicao(request)` → header `User-Agent` sanitizado): `auth.route.js` setup (`/api/auth/setup`), login, verify-email, google, set-password; `invites.route.js` (`POST /api/invites/:token/accept`); `auth.js:changePassword` (parâmetro `ua`, vindo de `password-change.route.js`). Sem UA → grava `NULL`. UA **não** entra em `safeAudit`/`logger` (nenhuma linha de log nova com UA).

## 5 · Testes (executados de verdade)

`cd app\server && npm test` → **35 arquivos · 311/311** (antes do card: 33 arquivos · 269/269).

| Arquivo | Casos | O que prova |
|---|---|---|
| `test\sessions-label.test.js` (novo) | **24** | tabela de derivação com 15 UAs reais (Chrome/Android, Samsung, Galaxy Tab sem `Mobile`, Edge, Opera, Firefox, Safari macOS, iPhone, iPad, FxiOS, CriOS, WebView, curl, bot, Chrome sem sistema); UA nulo/vazio; ordem de detecção; `aparelho`/`sistema`; rótulo nunca com UA/versão; sanitização (controles/zero-width/bidi); truncamento em 256 code points sem partir surrogate |
| `test\sessions-auth.test.js` (novo) | **17** | GET contrato/ordem/`atual` único/8 chaves por item/busca por campos proibidos; `total` 2 e 1 (nunca 0); GET não escreve `last_seen_at`; UA NULL → «Aparelho desconhecido» e revogável; DELETE 204 vazio + cookie revogado sem autenticar (`/me`, `/sessions`, `/campaigns`); idempotente (revogada/expirada → 204); `409 current_session`; `400` não-uuid; `404` inexistente; **IDOR** A não revoga B (`404` idêntico) e B segue válido; logout revoga só o cookie (SES-32); `revoke-others` preserva a atual, conta 2, B intacto, repetir → 0; corpo estrito (4 payloads → 400) e ausente ≡ `{}`; 401 sem sessão; **429 + Retry-After** (balde 3/min) e GET não bloqueado; **Origin** em produção (403 sem Origin / divergente, 204 com Origin); login grava UA e a API só devolve o rótulo; UA gigante truncado em 256 e controles removidos |
| `test\migrations.test.js` | 7 (era 6; +1) | 017 sobre banco até 016 com sessões (coluna, dados, sem coluna de IP, no-op) + contagens 16 → 17 |
| `test\contrato-rotas.test.js` | 3 | 93 → **96** rotas (as 3 novas existem no Fastify) |
| `auth-security.test.js` / `backup-restore.test.js` / `correcoes-seguranca.test.js` | — | só o literal do schema mais recente (`schemaVersion`) atualizado para `017-sessions-user-agent.sql` |

## 6 · Contrato

- `app\docs\fase-b\contrato-api.md`: cabeçalho (**96 rotas**), §1 (rate limit das 2 escritas), §6 (`409 current_session`), §8 (matriz: 3 rotas de escopo do próprio usuário), **§12 novo** (rotas, campos, rótulo, metadados/DS-01/DS-02, migração 017, testes, ajustes REV26-03/10/13) e SOURCES.
- `app\docs\fase-b\auth-v2\contrato-auth.md`: §2.1 ganha A18–A20 (ponte para `contrato-api.md` §12) e §1.1 ganha a linha de rate limit.

## 7 · Handoff ao SES5 (front)

1. **Listar:** `GET /api/auth/sessions` → `{ sessions, total }`; cada item `{ id, atual, aparelho, navegador, sistema, rotulo, criadaEm, ultimoUsoEm }`. **Marcar a atual pelo campo `atual === true`** (não comparar ids, não guardar id de sessão no cliente). A lista já vem com a atual primeiro e depois `last_seen_at DESC`; use a ordem como veio.
2. **Rótulo:** exiba `rotulo` direto (já é «Chrome · Android», «Chrome» ou «Aparelho desconhecido»). `aparelho`/`navegador`/`sistema` servem para ícone/aria-label; `navegador: 'Outro'` já vem com `rotulo: 'Aparelho desconhecido'` (não monte «Outro · …»).
3. **Revogar um:** `DELETE /api/auth/sessions/{encodeURIComponent(id)}` (sem corpo). `204` = sucesso (inclusive se já não existia: trate como sucesso e recarregue a lista); `404` = id sumiu (mesma coisa: recarregue); `409 { error: 'current_session' }` = aba velha tentando revogar a atual (não deve acontecer: a linha atual **não tem botão**); `400` = id inválido (bug do cliente); `401` → fluxo global (`/entrar?motivo=sessao`); `429` → use `Retry-After`.
4. **Revogar as outras:** `POST /api/auth/sessions/revoke-others` com corpo **`{}`** (JSON, `content-type: application/json`; qualquer outra chave → `400`). Resposta `200 { revogadas: N }` (N pode ser `0` em dupla aba — trate como sucesso e recarregue).
5. **A atual nunca cai:** os dois verbos preservam a sessão do cookie; depois de cada ação, recarregue `GET /api/auth/sessions`. O aparelho derrubado recebe `401 unauthorized` na próxima requisição (e o WS fecha `4401`).
6. **Datas:** `criadaEm`/`ultimoUsoEm` são ISO-8601 UTC (`toISOString()`), iguais às do banco; formate em fuso local conforme `03` §2. `ultimoUsoEm` é **aproximado** (histerese de 5 min) — a nota `TX-03c` («O último uso é atualizado a cada 5 minutos.») é obrigatória (SES-46).
7. **Não há cache no servidor:** `GET` responde `Cache-Control: no-store` (padrão de `/api/*`).
8. **Campos proibidos:** nada de `token_hash`, `user_agent`, `ip`, `user_id`, `expires_at` nem `sessionId` — não existem na resposta e não devem ser exibidos/logados.

## 8 · Para o arquiteto / dono

- **Nota de ADR** (proposta em `ux\28-sessions\02-analysis\08-privacidade-lgpd-e-nota-adr.md` §7): `sessions.user_agent TEXT NULL` (≤ 256), 3 rotas, `request.user.sessionId`, revogação em massa sem `revokeAllSessions`, sem IP; atualiza `ADR-0011` §«Não decidido aqui». **Não** editei `decisoes\` (fora do destino deste card).
- **DS-01** segue sendo decisão de dados pessoais do dono; se recusada, basta parar de gravar o UA (a coluna nullable e o fallback «Aparelho desconhecido» já funcionam) — o SES5 não muda.
- `README.md` (propostas futuras: «Gerenciar sessões ativas / dispositivos por usuário») sai quando o **SES5 entrar no deploy** (SES3/SES5, não este card).
- Texto da Política (`Legais.jsx`) e `VIGENCIA` são do SES5 (`08` §5–§6).

## 9 · Fechamento

- `git status` limpo dos meus arquivos (árvore tinha mudanças de outros cards — `app\web\`, `app\e2e\`, `ux\` — não tocadas por mim).
- **Commit local** `feat(server): sessoes ativas (listar, revogar, revogar outras)` (sem push).
- Suíte: `cd app\server && npm test` → **35 arquivos · 311/311**.
- `kanban_complete` com `metadata` `{"card":"SES4","migracao":"017-sessions-user-agent.sql","rotas":3,"tests":"311/311","commits":[...]}` + `kanban_comment` (handoff ao SES5) + `artifacts` (este arquivo e `contrato-api.md`).

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\migrations\017-sessions-user-agent.sql` — migração do card.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\session-label.js` — derivação do rótulo + sanitização/truncamento do UA.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\routes\sessions-auth.route.js` — as 3 rotas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\auth.js` — `createSession`/`uaDaRequisicao`/`getSessionUser`/`listUserSessions`/`revokeUserSession`/`revokeOtherUserSessions`.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\sessions-auth.test.js` · `sessions-label.test.js` — testes do card.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` §12 — contrato normativo.
