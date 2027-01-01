# 01 · Fontes lidas (somente leitura) — `arquivo:linha` e o que cada leitura provou

- **Card:** SES1 · **Data:** 2026-01-01 · **Base:** repositório `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (working copy; HEAD `9229808`, ramo de trabalho com arquivos alheios não commitados em `app\e2e` — não tocados).
- **Regra:** somente leitura. Nenhum arquivo de `app\`, `decisoes\`, `ux\04…08`, `ux\21…27` foi alterado. `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\` **não** foi lido.
- **Convenção:** `[V]` = trecho lido nesta rodada; `[D]` = decisão de design (SES1); `[NV]` = não verificado (aparelho real, leitor de tela, relógio de sessão).

## 1 · Servidor — sessões, auth e rate limit

| Arquivo:linha | O que foi lido | O que prova |
|---|---|---|
| `app\server\migrations\001-init.sql:10-19` | `CREATE TABLE sessions (id, user_id, token_hash, created_at, expires_at, last_seen_at, revoked_at)` + `idx_sessions_user` | A tabela **não** guarda `user_agent`, `ip`, rótulo de aparelho nem `last_path`; só datas e hash do token |
| `app\server\migrations\014-auth-v2.sql:1-200` | migração de auth v2 (users `password_hash` nullable, `user_identities`, `auth_tokens`, `campaign_sessions`, `combat_sessions`) | Nenhuma migração posterior tocou `sessions` (conferido em `ls migrations`: última é `015-roll-label.sql`) |
| `app\server\src\auth.js:143-147` | `revokeAllSessions(db, userId, nowIso)` → `UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL` | Revogar em massa já é uma instrução única; não distingue a sessão atual |
| `app\server\src\auth.js:149-159` | `createSession(db, userId, { ttlDays = 30, now })` → `INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, last_seen_at, revoked_at)` | Não recebe `request` nem UA — assinatura precisa ganhar o UA (ou um `criarSessaoDaRequisicao`) |
| `app\server\src\auth.js:161-186` | `LAST_SEEN_TOUCH_INTERVAL_MS = 5 min`; `getSessionUser` seleciona `s.id AS sessionId, s.last_seen_at AS lastSeenAt` mas **devolve só** `{ id, email, name }` | `request.user` não carrega `sessionId` hoje; a rota nova precisa dele para marcar «este aparelho» |
| `app\server\src\auth.js:221-227` | `revokeSession(db, token)` → revoga **pelo hash do token** | Só existe revogação «da sessão do cookie atual»; revogar **por id** é código novo |
| `app\server\src\auth.js:229-259` | `requireAuth(db)`: `getSessionUser` a cada requisição; 401 `unauthorized`; depois `writeLimiter.checkWrite(...)`; 429 `too_many_requests` + `retry-after` | Revalidação é **a cada request** (ADR-0011 §5) — base do SLA «1 request» |
| `app\server\src\auth.js:261-269` | `setSessionCookie(reply, config, token)` — `HttpOnly`, `SameSite=Lax`, `Secure`, `Max-Age = sessionTtlDays × 86400` | Cookie opaco de 30 dias; nada no cliente guarda token |
| `app\server\src\routes\auth.route.js:372-377` | `POST /api/auth/logout` — revoga pelo cookie, limpa cookie, `204` idempotente | «Sair» atual existe; é a única porta para encerrar **esta** sessão |
| `app\server\src\routes\auth.route.js:379-381` | `GET /api/auth/me` → `{ user: publicUser }` | Não diz **de onde** eu estou conectado; nada de sessões |
| `app\server\src\routes\auth.route.js:325, 366, 438, 718, 775` + `src\auth.js:212` + `src\routes\invites.route.js:537` | 7 chamadas de `createSession` (setup/login, login, verify-email, reset-password, set-password, google, join/convite) | Todas precisam registrar UA; senão sessões novas nascem «sem rótulo» |
| `app\server\src\write-limit.js:36-64` | `isApiWrite` (POST/PUT/PATCH/DELETE `/api/*`; `login|setup|logout` isentos); `sensitiveFamily` = import, whisper, message, roll, handout, password, account_delete, invite, death_save | `DELETE /api/auth/sessions/:id` e `POST …/revoke-others` caem no balde **geral** de escrita (300/min/usuário); `GET /api/auth/sessions` é leitura (sem `checkWrite`) |
| `app\server\src\write-limit.js:79-90, 153-176` | `createWriteLimiter`: `perUser=300/min`, `perIp=600/min`, `sensitivePerUser=120/min`; `checkWrite` devolve `{allowed, retryAfterSec}` | 429 é por janela fixa de 60 s com `Retry-After` — a UI só precisa ler o header |
| `app\server\src\config.js:55-58` | defaults `WRITE_RATE_LIMIT_PER_USER=300`, `…PER_IP=600`, `SENSITIVE_…=120` | Cita os números reais no handoff do SES4 |
| `app\server\src\ws.js:36-40, 414, 542, 562-584` | WS revalida sessão por publish; revogada → `ws.close(4401,'session_revoked')`; handshake inválido → 4401 | A queda por WS é **imediata no próximo publish**, não por temporizador |
| `app\server\src\housekeeping.js:1-42` | `purgeSessions`: apaga `sessions` revogadas/expiradas há mais de **7 dias** (padrão) | Retenção real das linhas de sessão → base do texto da Política (`08` §5) |
| `app\server\src\app.js:202-206` | `writeLimiter = createWriteLimiter(config)`; `app.decorate('writeLimiter', …)` | Rotas novas autenticadas já ganham o limite pelo `requireAuth` |

## 2 · Cliente — `/conta`, 401, rotas

| Arquivo:linha | O que foi lido | O que prova |
|---|---|---|
| `app\web\src\screens\Conta.jsx:26-148` | CM-01 `/conta`: identidade → «Seu e-mail» (`80-84`) → «Como você entra» (`86-89`) → «Senha» (`91-109`) → «Sair» (`111-134`) → `conta-perigo` «Excluir minha conta» (`136-141`) → links legais (`143`) | Ordem atual; não há bloco de sessões; «Sair» é `ms-btn--secundario ms-btn--48` com ícone `sair`; fila offline induz confirmação inline (`119-127`) |
| `app\web\src\screens\Conta.jsx:114-118` | `AlertaAuth tipo="erro" titulo="Não foi possível sair"` + `[Tentar de novo]` | Padrão de erro inline da casa |
| `app\web\src\screens\Conta.jsx:401-427` | `ExcluirConta`: esqueleto `role="status" aria-busy="true"` + `AlertaAuth` com `[Tentar de novo]` | Padrão de carregando/erro de bloco já aprovado (M1) |
| `app\web\src\screens\Conta.jsx:120-127` | `.ms-confirmar` (`role="group"`, `aria-label`, `autoFocus` em [Cancelar], destrutivo 48) | Padrão de **confirmação inline** (sem modal) que a SS-02 reusa |
| `app\web\src\context\AuthContext.jsx:60-68` | `limparLocal(uid)` — cache de leitura, snapshot, fila, ajuda, caches do SW | Consequência de um 401 num aparelho terceiro: **a fila offline dele se perde** |
| `app\web\src\context\AuthContext.jsx:84-123` | `iniciar()`: boot chama `/api/auth/status`, `/api/auth/me`, `/api/campaigns`; 401 em `/me` com sessão salva → `sessaoExpirada: true` | Boot já derruba e marca sessão expirada |
| `app\web\src\context\AuthContext.jsx:153-172` | `on401`: conta a fila antes de limpar; `replaceState('/entrar?motivo=sessao&voltar=…&perdidos=N')`; dispara `mestral:navegar` | O 401 já leva a `/entrar?motivo=sessao` com `voltar` — SS-03 só reusa (M1 CM-05) |
| `app\web\src\api.js:149-151` | `res.status === 401 && !noAuthRedirect` → `window.dispatchEvent(new CustomEvent('mestral:nao-autorizado'))` | Qualquer chamada nova com 401 cai no mesmo fluxo global |
| `app\web\src\api.js:24-27` | `ApiError` com `status`, `code`, `retryAfter`, `data` | `429` já expõe `retryAfter` (header) para a UI |
| `app\web\src\ws.js:64-65` | `4401` → `avisar('expirado')` + `onUnauthorized()` | WS derrubado também dispara o fluxo global |
| `app\web\src\router.js:7-12, 36-39` | `ROTAS` inclui `/conta`, `/conta/definir-senha`, `/conta/excluir`, `/conta/excluida`; `PUBLICAS` não inclui `/conta` | **Nenhuma rota nova** é necessária para o SES1 |
| `app\web\src\App.jsx:171-175, 204-214` | títulos `conta: 'Sua conta'` + sufixo « · Mestral RPG» | Título da aba não muda |
| `app\web\src\components\auth.jsx` (`AuthShell`, `AlertaAuth`, `StatusBanner`, `useEspera`) | usados por `Conta.jsx:4` | Reuso obrigatório do SES2/SES5 |

## 3 · Decisões e UX já aprovados

| Arquivo:linha | O que foi lido | O que prova |
|---|---|---|
| `decisoes\ADR-0011-sessao-auth.md:11-33, 53-59` | §1 cookie opaco 30 dias, `last_seen_at` com histerese 5 min; §5 revalidação a cada request e WS sweep; §9 cliente 401 → `/entrar?motivo=sessao`; **§«Não decidido aqui»: «Multi-device/sessões ativas por usuário (não há tela de gerenciar sessões)»** | Esta é a lacuna que o SES1 fecha |
| `decisoes\ADR-0022-conta-membros-e-sessao-expirada.md:19-30, 41-47` | `GET /api/auth/me` estendida; `set-password`/`change-password` revogam todas as sessões e abrem nova; §6 contrato 401→`/entrar?motivo=sessao&voltar=…&perdidos=N`; `/api/auth/logout` `204` idempotente | Revogação em massa **já existe** em troca/definição de senha; o 401 já tem contrato fechado |
| `ux\21-conta-membros\02-analysis\01-onde-vive-ia-e-mapa-telas.md:30-40, 70` | CM-01 `Sua conta`, ordem dos blocos, títulos « · Mestral RPG», sem rota nova | SES1 **encaixa um bloco** em CM-01; nenhuma rota nova |
| `ux\21-conta-membros\02-analysis\06-criterios-aceite-mc.md:28-35, 95` | MC-03 (hierarquia do perigo), MC-06 (foco/Esc), MC-10 (sair só após 204), MC-12 (estados de `/conta`), **MC-56: não existe «gerenciar sessões/aparelhos, sair de todos os aparelhos»** | MC-56 é o critério que o SES1 **substitui** (o bloco passa a existir); os demais continuam valendo |
| `ux\26-push\00-index.md` + `01-summary\resumo-ux.md` (PU1, pai deste card) | Bloco «Notificações» entra **entre «Senha» e «Sair»**; sem `user_agent` no push v1; «lista de aparelhos com rótulo e remoção individual fica para o SES1» | Ordem de `/conta` com o PU1: … Senha → Notificações → **Sessões** → Sair … |
| `README.md:236-248` | Propostas futuras; «Push notifications (Web Push)» continua listado; linha da proposta «Gerenciar sessões ativas / dispositivos por usuário» confirmada pelo dono no card | A proposta sai da lista quando o SES5 entrar no deploy (nota ao SES3) |

## 4 · O que NÃO foi lido / não verificado

- `web\` do original `C:\Users\jonna\Documents\mestral-rpg-app\` — proibido pelo card.
- `app\e2e\` (arquivos modificados/não commitados por outros workers na working copy) — fora do escopo.
- Comportamento real de UA em navegadores exóticos (Samsung Internet, Opera iOS, Firefox Focus), truncamento de UA em `256` chars, leitor de tela real (NVDA/VoiceOver/TalkBack), relógio de dispositivo fora de sincronia e tempo real de `visibilitychange` — `[NV]` (critérios P1 só com evidência de DOM/stub).
