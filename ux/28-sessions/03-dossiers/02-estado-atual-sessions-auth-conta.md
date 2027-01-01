# 02 · Estado atual — o que existe hoje para «sessões ativas» e o que NÃO existe

- **Card:** SES1 · **Data:** 2026-01-01 · **Base:** `01-fontes-lidas.md` · **Convenção:** `[V]` lido no código; `[D]` decisão SES1; `[NV]` não verificado.
- Este dossiê é **material bruto** (o que o código faz), sem interpretação nem recomendação — a leitura está em `02-analysis\01` e `02`.

## 1 · Tabela `sessions` (o que está gravado)

```sql
-- app/server/migrations/001-init.sql:10-19 [V]
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  revoked_at TEXT
);
CREATE INDEX idx_sessions_user ON sessions(user_id);
```

Colunas que **não** existem: `user_agent`, `ip`, `rotulo`, `device`, `last_path`, `created_via` (login/google/convite). Migrações `002…015` não alteram `sessions` (`015-roll-label.sql` é a última). [V]

## 2 · Ciclo de vida da sessão no servidor

| Operação | Onde | Comportamento [V] |
|---|---|---|
| Criar | `auth.js:149-159` via 7 chamadas (`auth.route.js:325,366,438,718,775`, `auth.js:212`, `invites.route.js:537`) | `id = randomUUID()`, `token = 32 bytes base64url`, banco guarda `sha256(token)`, `created_at = now`, `expires_at = now + ttlDays`, `last_seen_at = created_at`, `revoked_at = NULL` |
| Revalidar | `auth.js:167-186` (`getSessionUser`) | `WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > now`; toca `last_seen_at` só se ≥ 5 min; devolve `{ id, email, name }` (sem `sessionId` no retorno) |
| Revogar a atual | `auth.js:221-227` (`revokeSession(db, token)`) + `POST /api/auth/logout` (`auth.route.js:372-377`) | `UPDATE … revoked_at = now WHERE token_hash = ? AND revoked_at IS NULL`; limpa cookie; `204` idempotente |
| Revogar todas | `auth.js:143-147` (`revokeAllSessions`) — chamado em `change-password` (`auth.js:211`), `reset-password` (`auth.route.js:547`), `set-password` (`auth.route.js:774`) | `revoked_at = now WHERE user_id = ? AND revoked_at IS NULL` — **inclui a atual**; em seguida uma sessão nova é criada e o cookie é reemitido |
| Expirar | `expires_at` fixo (30 dias, `ADR-0011` §1) | Não há renovação deslizante; `last_seen_at` não estende `expires_at` |
| Excluir conta | `account-delete.js` (cascata `user_id`) | `DELETE FROM users` apaga as linhas de `sessions` por `ON DELETE CASCADE` |
| Expurgar | `housekeeping.js:1-42` (`purgeSessions`, retenção padrão 7 dias) | `DELETE FROM sessions WHERE (revoked_at IS NOT NULL AND revoked_at <= cutoff) OR (expires_at <= cutoff)` — sessão ativa nunca é tocada; **não** há histórico de sessões encerradas |

### Chamadas de `createSession` (todas precisam de UA para o rótulo funcionar) [V]

| # | Origem | Fluxo |
|---|---|---|
| 1 | `auth.route.js:325` | `setup` (primeiro acesso) — hoje aposentado no produto, rota ainda existe |
| 2 | `auth.route.js:366` | `POST /api/auth/login` (e-mail + senha) |
| 3 | `auth.route.js:438` | `POST /api/auth/verify-email` |
| 4 | `auth.route.js:718` | `POST /api/auth/reset-password` |
| 5 | `auth.route.js:775` | `POST /api/auth/set-password` |
| 6 | `auth.js:212` | `changePassword` (`POST /api/auth/change-password`) |
| 7 | `invites.route.js:537` | aceite de convite com conta existente (`/join`) |

## 3 · Como uma sessão revogada morre hoje [V]

1. **HTTP:** `requireAuth` chama `getSessionUser` em **toda** requisição → 401 `{ error: 'unauthorized' }` (`auth.js:229-236`).
2. **Cliente:** `api.js:149-151` dispara `mestral:nao-autorizado` (salvo `noAuthRedirect`); `AuthContext.jsx:153-172` conta a fila, limpa o aparelho, troca a URL para `/entrar?motivo=sessao&voltar=…&perdidos=N` e dispara `mestral:navegar`.
3. **WS:** `ws.js` do servidor revalida por publish; revogada → `close(4401, 'session_revoked')` (`ws.js:562-584`); cliente `ws.js:64-65` → `avisar('expirado')` + `onUnauthorized()`.
4. **Boot:** `AuthContext.iniciar()` (`84-123`): `/api/auth/me` 401 com snapshot salvo → `sessaoExpirada: true` → guard de rota manda para `/entrar?motivo=sessao`.

**O que não existe hoje [V]:** nenhum temporizador de revalidação; nenhuma revalidação por `visibilitychange`/foco; um aparelho parado numa tela que não faz request só descobre a revogação no próximo request, no próximo publish do WS ou no próximo boot/refresh.

## 4 · Rate limit aplicável às rotas novas [V]

- Escritas (`DELETE`, `POST`) autenticadas: `requireAuth` → `writeLimiter.checkWrite` → balde **geral** de 300/min por usuário e 600/min por IP (`write-limit.js:79-90`, `config.js:55-58`). `/api/auth/sessions*` **não** está em `sensitiveFamily` (`write-limit.js:51-64`) → pagaria 300/min, não 120/min.
- Resposta de 429: `429 { error: 'too_many_requests' }` + header `Retry-After` em segundos (`write-limit.js:178+`, `auth.js:238-241`).
- `GET /api/auth/sessions`: leitura — `checkWrite` não roda; só o balde por IP do `onRequest` (`app.js:256`).

## 5 · UI de `/conta` hoje (CM-01) [V]

Ordem de blocos em `Conta.jsx:72-147`:

| # | Bloco | Linha | Controles |
|---|---|---|---|
| 1 | identidade (avatar + nome) | `75-78` | — |
| 2 | «Seu e-mail» | `80-84` | somente leitura + nota |
| 3 | «Como você entra» | `86-89` | — |
| 4 | «Senha» | `91-109` | [Trocar senha] ou [Definir senha] (48, secundário) |
| 5 | «Sair» | `111-134` | [Sair] secundário 48 + confirmação inline quando há fila (`119-127`) + `AlertaAuth` de falha (`114-118`) |
| 6 | `conta-perigo` «Excluir minha conta» | `136-141` | [Excluir minha conta] destrutivo 48 |
| 7 | rodapé legal | `143` | links Privacidade/Termos + [← Minhas campanhas] |

- **Não existe** bloco de sessões/aparelhos nem qualquer controle que leia as outras linhas de `sessions` [V].
- O PU1 (card pai `t_74c9c7ff`) decide encaixar **«Notificações» entre «Senha» e «Sair»** — ainda não implementado no código [V].
- `ux\21-conta-membros\06-criterios-aceite-mc.md:95` (MC-56) exige hoje que **não exista** «gerenciar sessões/aparelhos, sair de todos os aparelhos» — o SES1 torna esse critério obsoleto para o bloco novo [V].
- `Conta.jsx:120-127` já traz o padrão de **confirmação inline** `.ms-confirmar` (`role="group"`, `aria-label`, `autoFocus` em Cancelar, destrutivo 48) e `Conta.jsx:401-427` o padrão de esqueleto + `AlertaAuth` com `[Tentar de novo]` [V].

## 6 · Contrato e documentação existentes [V]

- `docs\fase-b\auth-v2\contrato-auth.md` — cita `sessions.revoked_at` só em reset/troca de senha e exclusão; **não** tem nenhuma rota `/api/auth/sessions`.
- `docs\fase-b\contrato-api.md` — sem nenhuma rota de sessões.
- `decisoes\ADR-0011:58` registra em «Não decidido aqui»: «Multi-device/sessões ativas por usuário (não há tela de gerenciar sessões; só revogação no logout/reset)».
- `README.md:236-248` — a proposta «Gerenciar sessões ativas / dispositivos por usuário» continua na lista de propostas futuras (a remoção é do SES5/SES3 quando o deploy entrar).

## 7 · Resumo do que falta construir (para SES4/SES5)

| Peça | Existe? | Quem entrega |
|---|---|---|
| Coluna de UA (ou equivalente) em `sessions` + rótulo | Não | SES4 (migração) |
| `sessionId` em `request.user` | Não (`getSessionUser` seleciona, mas não devolve) | SES4 |
| `GET /api/auth/sessions` | Não | SES4 |
| `DELETE /api/auth/sessions/:id` (por id, com posse e guarda de «atual») | Não | SES4 |
| `POST /api/auth/sessions/revoke-others` | Não | SES4 |
| Bloco «Onde você está conectado» em `/conta` | Não | SES2 (desenho) / SES5 (código) |
| Revalidação ao voltar o foco (`visibilitychange`) | Não | SES5 |
| Texto na Política de Privacidade sobre UA da sessão | Não | SES5 + dono (`08` §5) |
