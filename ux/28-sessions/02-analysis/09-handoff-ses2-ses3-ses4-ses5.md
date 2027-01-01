# 09 · Handoff — SES2 (UI), SES3 (artefatos), SES4 (backend) e SES5 (web)

- **Card:** SES1 · **Data:** 2026-01-01 · **Base:** `01`–`08`. Este arquivo é o resumo operacional; em conflito com L2, a **L2 vence**.

## 1 · Para o SES2 · UI Designer (`ux\29-sessions-ui\`)

**O que desenhar (360×800 primeiro; 1280×720; 2 temas):**
1. **SS-01 — bloco «Onde você está conectado» em `/conta`**, 8 variantes: **A** carregando (esqueleto de 2 linhas), **B** lista com ≥ 1 outro, **C** só este aparelho, **D** erro de carga (offline e 5xx), **E** revogando («Saindo…» na linha) + resultado, **F** 429 com contagem, **H** lista desatualizada (só a linha removida + anúncio; sem desenho próprio), + a linha do **tempo** (atual) e a linha de **outro aparelho** em detalhe. Estrutura e textos: `04` §2 e `03` §1–2.
2. **SS-02 — confirmação inline «Sair dos outros aparelhos»**: A (1 outro), B (2+ com `TX-13`), C (ocupado), D (erro). Estado aberto no 360 e no 1280.
3. **SS-03 — não é peça nova:** `/entrar?motivo=sessao` já é CM-05 (M1). Só confirmar que `voltar=%2Fconta` é o destino.

**Componentes novos (numeração: `ux\25` vai até C70; o PU2 usa **C71–C78** (`ux\27`); **o SES2 começa em C79** — conferir o maior `C` vigente antes de numerar):** «linha de sessão/aparelho» (rótulo + metadados + selo «Este aparelho» + botão opcional; estados normal/atual/saindo), «selo de estado (Este aparelho)», «botão de ação em massa do bloco», «grupo de confirmação inline no lugar do gatilho» (reuso de `.ms-confirmar` com variante sem destrutivo).

**Reuso obrigatório:** `AuthShell largo`; `.conta-sec` / `.conta-sec__titulo` / `.conta-acoes`; `.ap-p` / `.ap-note`; `.ms-confirmar` / `.ms-confirmar__acoes` (`Conta.jsx:120-127`); `AlertaAuth` e `StatusBanner`; `.ms-btn--secundario ms-btn--48`; `.ms-esqueleto` (`Conta.jsx:404-408`); `ms-sr`. **Proibido:** `Dialogo`/`<dialog>`/`aria-modal`; hex novo; esconder estado em hover; estado só por cor; ícone `alerta`/vermelho no bloco (não é perigo); `.ms-btn--destrutivo` em botão de sessão; botão de sair na linha atual; mudar a ordem dos outros blocos de `/conta`.

**O que o SES2 precisa provar (prints + medição):** contraste AA nos 2 temas (texto 4,5:1; bordas/selo/foco 3:1; estado ocupado (`aria-disabled` + «Saindo…») distinguível sem cor); alvos ≥ 48 (menores ≥ 44); 0 overflow em 360 e 1280 (rótulo «Samsung Internet · Android»); ordem de Tab = DOM (linhas → em massa); `h2` focado por script com anel visível; a linha atual marcada por **selo textual**, não só fundo; `prefers-reduced-motion` sem transição; textos **exatos** de `03` (não reescrever).

**Não escolher no SES2:** rotas (nenhuma nova), status HTTP, nomes de campos da API, copy (fixa no `03`), o que guardar no banco.

## 2 · Para o SES3 · artefatos + `ux\08`

- **Artefatos:** desenhar `SS-01` (A–H), `SS-02` (A–D); incorporar o bloco ao mockup de `/conta` (CM-01) **entre «Notificações» e «Sair»** (ou entre «Senha» e «Sair» se o PU1 ainda não estiver no mockup); 2 temas; 360 e 1280.
- **`ux\08`:** incorporar **SES-01…SES-48** (40 P0 · 8 P1) como AC **depois de AC-343** (`ux\08` já vai até AC-343; o SES3 começa em **AC-344** — conferir o maior AC vigente antes de numerar); anotar os P1: SES-06, 21, 30, 32, 38, 42, 47, 48.
- **`ux\21` (M1):** **MC-56** perde a parte «não existe gerenciar sessões/aparelhos, sair de todos os aparelhos» (o bloco agora existe); na CM-01, a ordem ganha a linha do bloco novo; o resto de MC-01…MC-55/57/58 **não reabre**.
- **`ux\03`:** §8.1/§8.7 (estados de `/conta`) ganham o bloco de sessões; **sem** rota nova em §7.
- **`README.md`:** a proposta «Gerenciar sessões ativas / dispositivos por usuário» sai da lista quando o **SES5 entrar no deploy** (anotar no card de fechamento, como em PU1/RL1).
- **`decisoes\`:** não é do SES3; a nota de ADR está em `08` §7 (arquiteto/SES4).

## 3 · Contrato de dados (referência comum a SES4 e SES5)

### Banco
```
sessions
  id            TEXT PRIMARY KEY (uuid)         -- já existe
  user_id       TEXT NOT NULL                    -- já existe
  token_hash    TEXT NOT NULL UNIQUE             -- já existe
  created_at    TEXT NOT NULL                    -- já existe
  expires_at    TEXT NOT NULL                    -- já existe
  last_seen_at  TEXT NOT NULL                    -- já existe
  revoked_at    TEXT                             -- já existe
  user_agent    TEXT NULL                        -- NOVO (DS-01), ≤ 256 chars
```
> **Migração:** usar o **próximo número livre** (o último é `015-roll-label.sql`; conferir no momento — outro card pode ter usado `016`). Sem coluna de IP. Sem índice novo obrigatório (a lista é por `user_id`, já indexado).

### Rotas (todas `requireAuth`; escritas com `Origin`; escopo do próprio usuário)

| Rota | Corpo | Sucesso | Erros |
|---|---|---|---|
| `GET /api/auth/sessions` | — | `200 { sessions: [{ id, atual, aparelho, navegador, sistema, rotulo, criadaEm, ultimoUsoEm }], total }` | `401 unauthorized`, `5xx` |
| `DELETE /api/auth/sessions/:id` | — | `204` (vazio; idempotente: já revogada/expirada → `204`) | `400 invalid_input` · `401` · `404 not_found` (id inexistente **ou de outro usuário**) · `409 current_session` · `429` |
| `POST /api/auth/sessions/revoke-others` | `{}` (estrito; campo extra → `400`) | `200 { revogadas: N }` (N ≥ 0) | `400 invalid_input` · `401` · `429` · `5xx` |

- `sessions` = `WHERE user_id = ? AND revoked_at IS NULL AND expires_at > ?`, `ORDER BY (id = ?) DESC, last_seen_at DESC` (o `?` é o `sessionId` atual). `total = sessions.length`.
- `id` é `sessions.id` (uuid) — opaco. **Nunca** `token_hash`, `user_agent`, `ip`, `user_id`, `expires_at` na resposta.
- **`atual`:** `id === request.user.sessionId` — exatamente um `true`. Requires `getSessionUser` devolver `sessionId` (`auth.js:167-186` já seleciona `s.id AS sessionId`; hoje descarta no `return`).
- **`409 current_session`:** `DELETE /api/auth/sessions/:id` com `id === sessionId atual` → `409 { error: 'current_session' }` (o cliente nunca oferece esse botão; é defesa).
- **`revoke-others`:** `UPDATE sessions SET revoked_at = now WHERE user_id = ? AND revoked_at IS NULL AND expires_at > now AND id != ?` (o `sessionId` atual). **NÃO** usar `revokeAllSessions` (que derruba a atual). `revogadas = changes`.
- **`DELETE`:** `UPDATE sessions SET revoked_at = now WHERE id = ? AND user_id = ? AND revoked_at IS NULL`; se `changes = 0`: verificar posse — id existe para outro usuário → `404 not_found`; id do próprio já revogado/expirado → `204` (idempotente); id inexistente → `404 not_found`. O cliente não distingue `'revoked'` de `'already'`: todo `204` é sucesso normal (F-03, anúncio «Você saiu de {rotulo}…»); só o `404` dispara o estado H (F-04) — REV36-04. `:id` fora do formato uuid → `400 invalid_input` (zod `uuid()`).
- **Derivação do rótulo:** tabela em `01` §3 (ordem Edge → Opera → Samsung → Firefox → Chrome → Safari; sistema; fallback). `rotulo = 'Aparelho desconhecido'` quando não há navegador; senão `'{navegador} · {sistema}'` (sem sistema → só navegador).
- **Rate limit:** `DELETE`/`POST` caem no balde **geral** de escrita (`300/min/usuário`, `600/min/IP` — `write-limit.js:79-90`) via `requireAuth`; **não** adicionar à `sensitiveFamily` (não é credencial). `GET` não passa por `checkWrite`. `429` sempre com `Retry-After` (header) — o hook padrão já faz.
- **Novas rotas entram em `docs\fase-b\auth-v2\contrato-auth.md` (e `contrato-api.md` §1) no SES4** — fora do escopo de `ux\28`.

## 4 · Para o SES4 · backend (`app\server\`)

1. **Migração** (próximo número livre): `ALTER TABLE sessions ADD COLUMN user_agent TEXT` (nullable, sem default).
2. **`createSession`** (`auth.js:149-159`) ganha `{ ua }` (ou um helper `uaDaRequisicao(request)` que trunca em 256): `INSERT … user_agent` — atualizar as **7** origens: `auth.route.js:325, 366, 438, 718, 775`, `auth.js:212` (`changePassword` precisa receber o UA de quem chamou), `invites.route.js:537`. **Sem UA** (ex.: teste unitário antigo) → grava `NULL`; a linha continua válida.
3. **`getSessionUser`** devolve `sessionId: row.sessionId` no objeto (junto de `id, email, name`); **`request.user.sessionId`** passa a existir. Não vazar em `publicUser`/respostas.
4. **Módulo de rótulo** (`session-label.js` ou função em `auth.js`): `rotuloDeSessao(userAgent)` → `{ aparelho, navegador, sistema, rotulo }` conforme `01` §3; puro, testável com UAs reais/estranhos/vazios.
5. **As 3 rotas** em `routes\auth.route.js` (ou `routes\sessions-auth.route.js` — o nome fica com o SES4; **não** confundir com `routes\sessions.route.js`, que é de sessões de campanha!) conforme §3. Zod estrito; `Origin` (hook global já cobre; manter `isOriginAllowed` se a rota for pública — não é).
6. **Logs:** `user_agent` **não** entra em `safeAudit`/log (`ADR-0011` §8).
7. **Testes (unit/integração):** `total` e ordem; `atual` único; `DELETE` posse/`404`/`409`/idempotência/`400`; `revoke-others` preserva a atual e conta certo; `revoked_at`/`expires_at` excluídos; `user_agent` NULL → «Aparelho desconhecido»; derivação de rótulo (Edge/Opera/Samsung/iPad/Safari/Firefox/desconhecido); `GET` sem campos proibidos; `429` com `Retry-After`; `revoke-others` com corpo extra → `400`.
8. **Não fazer:** coluna de IP; rota para revogar a própria sessão atual; `DELETE FROM sessions` (a limpeza é do `housekeeping`); mexer em `revokeAllSessions` (segue sendo o caminho de troca/definição de senha e reset); mudar o TTL.

## 5 · Para o SES5 · web (`app\web\`)

1. **Bloco em `Conta.jsx`** (componente próprio, ex.: `SecaoSessoes` em `Conta.jsx` ou `components/sessoes.jsx` — decisão do SES5), montado **entre «Notificações» e «Sair»** (se o PU1 não estiver lá, entre «Senha» e «Sair»). `<section className="conta-sec" aria-labelledby="conta-sessoes-t">`.
2. **Chamadas:** `get('/api/auth/sessions')` ao montar; `del('/api/auth/sessions/' + encodeURIComponent(id))`; `post('/api/auth/sessions/revoke-others', {})`. Erros via `ApiError` (`err.status === 0` = offline; `err.code === 'too_many_requests'`; `err.retryAfter`); **não** usar `noAuthRedirect` (o 401 tem de cair no fluxo global).
3. **Estados e copy:** `03` §4–8 literal; `02` §1–5 (A–H, SS-02 A–D, F-01…F-12). Esqueleto com `role="status" aria-busy="true"`; região viva única `<div class="ms-sr" role="status" aria-live="polite" aria-atomic="true">` desde o estado A; erros com `AlertaAuth`/`role="alert"` usando **`foco={false}`** (como `Conta.jsx:115,422`) — o foco vai para [Tentar de novo] (`04` §4). No `DELETE`, `204` (novo ou idempotente, SES-39) → anúncio normal de saída (F-03); `404` → estado H «Esse aparelho já não estava conectado…» (F-04/REV36-04).
4. **Foco/teclado:** `h2` `tabIndex="-1"`; foco por linha (próxima linha → `h2`); SS-02 com `autoFocus` em [Cancelar] e `Esc` devolvendo o foco ao gatilho; **botão ocupado = `aria-disabled="true"` + `aria-busy="true"` + guarda no `onClick`**, nunca `disabled` nativo (com `disabled` o foco cai no `body`; com `aria-disabled` o foco permanece e o botão segue no Tab) — vale para linha, em massa, [Cancelar] e 429; grupo `role="group"` sem `aria-modal`; botões nativos.
5. **Datas:** helpers de `03` §2 («agora mesmo»/«há N min»/«há N h»/«ontem, HH:MM»/«dd/mm/aaaa, HH:MM»; `criadaEm` hoje/ontem/data — regime único, sem bucket «hoje, HH:MM»), `<time dateTime>`; diferença negativa → «agora mesmo»; **`ultimoUsoEm` é aproximado (histerese de 5 min de `last_seen_at`) → mostrar a nota `TX-03c` «O último uso é atualizado a cada 5 minutos.»**. 429: anunciar **uma vez** na região viva (N inicial) e contar num elemento não-live (`aria-hidden` no número que muda).
6. **Lista não é cacheada:** não usar `guardarCache`/`lerCache`; recarregar `GET` ao voltar o foco (`visibilitychange` visível, throttle 30 s) e após cada ação.
7. **Revalidação no foco (F-10/SES-29):** em `AuthContext` (ou no `App`) — `visibilitychange`/`focus` da janela, com usuário logado e `navigator.onLine !== false`: `get('/api/auth/me', { noAuthRedirect: true })`, throttle 30 s; `401` → `window.dispatchEvent(new CustomEvent('mestral:nao-autorizado'))` (fluxo global já existente); `200` → nada. **Sem `setInterval`**; nada com aba oculta; não roubar foco.
8. **`Legais.jsx`:** parágrafo de `08` §5 em «Quais dados guardamos»; atualizar `VIGENCIA` no deploy (com o dono).
9. **O que não muda:** `POST /api/auth/logout` e o bloco «Sair»; `Ajuda`; `router.js`/`App.jsx`; `scrim`/tema; nenhum arquivo de `ux\`.
10. **Testes (e2e):** sugestão de arquivo `sessions.spec.mjs` cobrindo SES-01…SES-48 de método `e2e`/`dev`; stubs para 500/429/offline/401/`409`/`404` (e `DELETE` `204` idempotente — SES-16 b/REV36-04); `visibilitychange` disparado com `page.evaluate`.

## 6 · Rastreabilidade (critério → consumidor)

| Faixa | Quem implementa | Quem testa |
|---|---|---|
| SES-01…07 (IA/encaixe/visual) | SES2 desenha; SES5 codifica | SES5 e2e/visual |
| SES-08…27 (lista, ações, confirmação, erros) | SES5 (com contrato do SES4) | SES5 e2e |
| SES-28…32 (SLA/WS/«Sair») | SES4 (servidor já cumpre) + SES5 (`visibilitychange`) | SES5 e2e + SES4 unit |
| SES-33…42 (contrato, posse, privacidade, rate limit) | **SES4** | SES4 unit/api |
| SES-43…48 (a11y, datas, Política) | SES5 (48: SES5 + dono) | SES5 e2e/dev |
