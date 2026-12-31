# ADR-0020 — Convite por e-mail: nominal (e-mail + token hash), sem «copiar link», padrão 7 dias, reenvio com cooldown e rotação de token

- **Status:** **adotada** — decisão do arquiteto no card U4, seguindo as recomendações DI-01…DI-06 do G1 (pendentes de confirmação do dono, marcadas no checklist).
- **Data:** 2026-12-30
- **Decisores:** technical-architect (card U4) · dono (pedido: convite por e-mail com Resend + domínio, 30/12/2026)
- **Contexto de origem:** card U4 (acréscimo de escopo, 17:19); `ux\17-invite-email\01-summary` (decisões 1–8), `02-analysis\02-fluxos-e-estados.md`, `07-decisoes-abertas.md` DI-01…DI-06, `08-handoff-g2-g3-u4.md` §3; `ux\08` AC-179…AC-212 (IV-01…IV-34); `decisoes\ADR-0012` (aceite de convite com conta existente; 404 único); `app\server\src\routes\invites.route.js` (estado atual).
- **Evidência:** `[V]` `invites.route.js:17-197`, `001-init.sql:39-51`, `010-request-idempotency.sql:32-33`, `ADR-0012`; `[D]` decisão desta ADR.

## Contexto

- Hoje o GM chama `POST /api/campaigns/:campaignId/invites` (só `expiresInHours`, padrão 72) e recebe o **token em claro uma única vez** para copiar e mandar por fora; a lista não tem e-mail, não tem reenviar e só mostra `usedAt/revokedAt/expiresAt` (`invites.route.js:53-116`).
- O token só existe em hash no banco (`invites.token_hash = sha256(token)`), então **um reenvio não consegue reenviar «o mesmo link»** sem guardar o token em claro.
- O aceite tem duas portas: `POST /api/invites/:token/accept` (conta nova; `409 email_taken`) e `POST /api/invites/:token/join` (conta existente; ADR-0012). A `ADR-0012` descartou «convite nominal como trava» e manteve `404 invite_invalid` único para inválido/expirado/revogado/usado.
- O domínio `mestral-rpg.com.br` está no ar e o Resend entra pelo ADR-0017 (mesmo `mailer`, `RESEND_API_KEY`, `MAIL_FROM`).

## Decisão

1. **Convite nominal entregue por e-mail; «copiar link» sai** (DI-01). O token **não** aparece em tela nem na resposta do `POST`; viaja só dentro do e-mail. A recuperação de «não chegou» é **[Reenviar]** / **[Revogar] + convidar de novo**.
2. **Modelo (`invites`, migração 014):** colunas novas `email TEXT NULL` (normalizado `trim().toLowerCase()`; `NULL` = convite por link legado), `note TEXT NULL` (apelido opcional do GM, ≤ 40), `last_sent_at TEXT NULL`, `resend_available_at TEXT NULL`, `last_email_status TEXT NULL CHECK IN ('sent','failed')`. **`status` não é coluna — é derivado:** `used_at IS NOT NULL` → `accepted`; `revoked_at IS NOT NULL` → `revoked`; `expires_at <= agora` → `expired`; `email IS NULL` → `legacy_link_only`; senão `pending`. `used_at`/`used_by` continuam sendo `acceptedAt`/`acceptedBy` no DTO (compatibilidade com `accept`/`join`). Índice **único parcial** `idx_invites_pending_email (campaign_id, lower(email)) WHERE email IS NOT NULL AND used_at IS NULL AND revoked_at IS NULL` garante **um pendente por (mesa, e-mail)**.
3. **`POST /api/campaigns/:campaignId/invites`** (GM; `Origin`): corpo estrito `{ email: z.email(), note?: string.trim().max(40), expiresInDays?: int 1..7 (padrão 7), requestId? }`.
   - **201** `{ invite: { id, email, note, role:'player', status:'pending', expiresAt, createdAt, lastSentAt, resendAvailableAt, emailSent, emailSentAt }, duplicate:false }` — **sem `token`**;
   - convite **pendente** para o mesmo e-mail → **200** com o convite existente e `duplicate:true` (não envia e-mail de novo);
   - convite **expirado** para o mesmo e-mail → na mesma transação marca o expirado `revoked_at = agora` (libera o índice parcial) e cria o novo;
   - `requestId` idempotente (010) devolve o convite existente com `200` e `emailSent:false` (não reenvia);
   - teto **50 convites pendentes** por campanha → `409 invite_limit`;
   - envio: `mailer`/Resend, template `invite`, link `https://mestral-rpg.com.br/convite/<token>` (o mesmo `/convite/:token` do SPA), assunto `{Mestre} convidou você para a mesa «{mesa}»` (fallback sem mestre), texto literal de `ux\17\02\03` §5/IV-E1, `expiresAt` em pt-BR (`America/Sao_Paulo`), **sem rastreio/pixel**, mesmo texto exista ou não conta;
   - provedor desligado → `503 mail_unavailable` sem criar convite (ADR-0017 §2); falha do provedor **na hora do envio** → `201` com `emailSent:false` e `last_email_status='failed'` (o convite existe e o GM vê «e-mail não saiu»);
   - validade padrão **7 dias** (DI-02; teto 168 h já aceito hoje, `invites.route.js:18`); `expiresInHours` deixa de existir (quebra compatibilidade — U5/U6 atualizam juntos).
4. **`GET /api/campaigns/:campaignId/invites`** (GM): `{ invites: [{ id, email, note, role, status, expiresAt, createdAt, lastSentAt, resendAvailableAt, emailSentLast, acceptedAt, acceptedByName, legacyLinkOnly }] }` — `status` derivado (§2), `acceptedByName` = `users.name` de `used_by` (ou `null`), `emailSentLast` = `last_email_status === 'sent'` (ou `null`); ordem `created_at DESC`; histórico nunca some.
5. **`POST /api/campaigns/:campaignId/invites/:inviteId/resend`** (GM): só convite `pending` (senão **`409 invite_not_pending`**; `404 not_found` se não é da mesa); cooldown **60 s** por convite (`resend_available_at > agora` → **`429`** + `Retry-After`); **rotaciona o token** (novo `token_hash`; o link do e-mail anterior deixa de valer) e **não estende** `expires_at`; `resend_available_at = agora + 60 s`, `last_sent_at = agora`; resposta `200 { invite, emailSent, resendAvailableAt }`.
   - **Delta registrado:** o AC-190 («mesmo link») fica **superado** — como só há hash no banco, o reenvio emite link novo; o texto/assunto é o mesmo.
6. **`DELETE /api/campaigns/:campaignId/invites/:inviteId`** (GM): `204` idempotente para pendente/expirado/revogado (marca `revoked_at`); convite **aceito** → **`409 invite_not_pending`** (o histórico não é revogado).
7. **`GET /api/invites/:token`** (pública) — passa a devolver `{ campaignName, role, expiresAt, inviterName, emailMasked, legacyLinkOnly }` e, **quando há cookie de sessão válido**, acrescenta `{ sessionEmailMatches, alreadyMember, campaignId }` (`sessionEmailMatches = e-mail da sessão === invite.email`; `null` para convite legado; `alreadyMember`/`campaignId` da membership). `emailMasked` = `a•••@exemplo.com` (primeiro caractere + domínio); `inviterName` = `users.name` de `created_by` (ou `null` se a conta foi excluída). `404 invite_invalid` **único** para inválido/revogado/expirado/usado (DI-04, ADR-0012).
8. **`accept`/`join` inalterados** — DI-03: o convite **não** trava no e-mail (o token é a chave; a UI avisa em sessão de outro e-mail, IV-05b). `accept` cria a conta já verificada (`email_verified_at = agora`, ADR-0018 §6). O `409 email_taken` no `accept` continua (texto novo de `ux\13`).
9. **Sem enumeração:** a resposta do `POST …/invites` é igual para e-mail com ou sem conta; nunca se consulta se o e-mail tem conta; `accept`/`join` não mudam.
10. **Rate limit e cache:** envio/reenvio na família sensível (120/min por usuário) + cooldown 60 s por convite; `·/invites` é lista de GM (cache do aparelho do GM, limpo no logout/401 — G1 §8); e-mail do convidado nunca vai para log/métrica (só `user_id`, `campaign_id`, `template`, `outcome`).
11. **CSP/privacidade:** nada novo; o e-mail só aponta `Privacidade` e `Termos` do domínio canônico.

## Alternativas descartadas

- **Manter «copiar link» como opção secundária** (DI-01 alternativa) — exigiria devolver o token em claro na resposta/lista (ou uma rota que reemita), reintroduz o link encaminhável que quebra a nominalidade e dois métodos de entrega.
- **Validade 72 h** (status quo) — curta para e-mail; 7 dias é o teto que o servidor já aceitava.
- **Travar o convite ao e-mail** (`403 invite_email_mismatch` em `accept`/`join`) — quebraria o caso comum do Google com e-mail diferente e exige rota/erro novos; `ADR-0012:35` já descartou; a UI avisa (IV-22) e oferece «Sair e usar outra conta».
- **Distinguir expirado × revogado × usado na API** (410 por motivo) — quebra o 404 único testado (`ADR-0012:21`) sem mudar a ação necessária; a tela já une os motivos.
- **Guardar o token em claro para «reenviar o mesmo link»** — vazamento do banco vira convite vivo para qualquer mesa; a rotação é mais segura e resolve o mesmo caso.
- **Reenvio sem cooldown / e-mail para quem já é membro ignorado** (DI-06 alternativa) — sem cooldown, clique repetido vira spam; ignorar membro silenciava o GM; o convite a membro é enviado como qualquer outro e a prévia mostra «Você já está nesta mesa».
- **Tabela nova `invites_v2`** — as colunas cabem em `invites` (ALTER/rebuild no padrão das migrações) e `accept`/`join` continuam lendo `token_hash`, `used_at`, `used_by`.

## Consequências

- **Positivas:** convite nominal com entrega verificável; token só em hash; histórico de status com 4 estados + legado; sem enumeração; reuso do `mailer` do ADR-0017; migração aditiva (5 colunas + 1 índice parcial + rebuild de `invites` para o `used_by SET NULL` do ADR-0019).
- **Negativas / custos:** quebra da resposta do `POST …/invites` (sem `token`; `expiresInDays` em vez de `expiresInHours`) — clientes e testes antigos precisam ser atualizados no mesmo passe (U5/U6); reenvio invalida o link anterior (o GM precisa saber que «Reenviar» gera novo link — a UI já diz «Reenvio»); depende do provedor de e-mail no ar.
- **Riscos:** (a) e-mail em spam (checklist DNS do dono); (b) convite a endereço errado (só resta revogar e convidar de novo — cooldown 60 s); (c) `emailMasked` é o único dado de terceiro na prévia pública — só para quem tem o token válido, como já acontece com `campaignName`.
- **Testes (U6):** IV-01…IV-34 (AC-179…AC-212); uniformidade (mesma resposta para e-mail com/sem conta); duplicado → 200 sem reenvio; expirado → convidar de novo libera o índice; reenvio → 429 no cooldown, 200 depois, link antigo → 404; revogar aceito → 409; prévia com/sem sessão (mascarado, `sessionEmailMatches`, `alreadyMember`); provedor caindo → `emailSent:false` e linha «e-mail não saiu»; `503 mail_unavailable` sem chaves.

## Não decidido aqui / não verificado

- Posição do dono em DI-01/DI-02/DI-05/DI-06 (recomendações adotadas; checklist de `arquitetura-auth.md` §8).
- Entregabilidade real (SPF/DKIM/DMARC) — `[NV]` até os registros no registro.br.
- Se o convite legado (por link, `email NULL`) continua **aceitável** para sempre: sim (`legacy_link_only`), sem botão «Reenviar»; ele expira sozinho em 7 dias (teto de 168 h).
- Bounce/entrega por endereço, lembrete antes de expirar, «quem convidou quem» fora da aba — cortados no G1.

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` §3 (`/api/campaigns/:id/invites*`, `/api/invites/:token`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\modelo-auth.md` §2 (`invites`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\08-handoff-g2-g3-u4.md` §3
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0012-aceite-convite-conta-existente.md` · `ADR-0017-recuperacao-senha-email-resend.md` · `ADR-0018-cadastro-ativacao-vinculo.md` · `ADR-0019-exclusao-conta.md`
