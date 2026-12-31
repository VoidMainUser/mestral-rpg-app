# ADR-0019 — Exclusão da própria conta: imediata, com confirmação forte, anonimização da autoria nas mesas que continuam e transferência obrigatória de GM

- **Status:** **adotada** — decisão do arquiteto no card U4, seguindo as recomendações DE-01…DE-06 do E1 (pendentes de confirmação do dono, marcadas no checklist).
- **Data:** 2026-12-30
- **Decisores:** technical-architect (card U4) · dono (pedido: «o usuário pode apagar a própria conta», 30/12/2026)
- **Contexto de origem:** card U4 (acréscimo de escopo, 17:02); `ux\15-auth-account-delete\01-summary` (decisões 1–8), `02-analysis\02-fluxos-e-consequencias.md` §0 (regras R1–R7 e matriz §0.1), `04-confirmacao-forte-e-efeitos.md`, `08-decisoes-abertas.md` DE-01…DE-06, `09-handoff-e2-e3-u4.md` §3; `ux\21-conta-membros\02-analysis\08-handoff-ui-u5-u6.md` §3 item 7; `ux\08` AC-143…AC-178 (ED-01…ED-36); `app\web\src\screens\Legais.jsx` §6/§7 (texto do E3).
- **Evidência:** `[V]` `app\server\migrations\001-init.sql`…`013`, `modelo-dados.md` §2 (FKs), `campaigns.route.js:169-197` (cascata de `DELETE /campaigns` com arquivos após o commit); `[D]` decisão desta ADR.

## Contexto

- Não existe rota nem tela de exclusão de conta; a Política de Privacidade (já atualizada no E3, `Legais.jsx`) promete autoatendimento em **Sua conta → Excluir minha conta**, efeito imediato e cópias de segurança expirando em até 90 dias.
- O banco **não** sustenta hoje um `DELETE FROM users` limpo: `events.actor_user_id` e `invites.used_by` são `REFERENCES users(id)` **sem `ON DELETE`** (bloqueiam); `rolls.user_id` é `NOT NULL`; e `notes.created_by`, `campaign_sessions.created_by`, `combat_sessions.created_by` são `ON DELETE CASCADE` — apagariam conteúdo de mesa que precisa **ficar** quando o mestre entrega a mesa (E1 R5).
- O E1 fixou as travas (senha atual **ou** e-mail da conta + digitar `EXCLUIR`), sem carência, sem re-autenticação Google, e a matriz do que apaga/anonimiza/fica (R1–R7). A mesa de mestre com outros membros **precisa** de um novo mestre escolhido explicitamente; mesa de mestre único é apagada em cascata.

## Decisão

1. **Efeito imediato (DE-01), sem carência e sem segunda chance**; exclusão lógica nenhuma: o `DELETE` é real, em **uma única transação `IMMEDIATE`**, com limpeza dos arquivos de retrato **depois** do commit (padrão de `DELETE /campaigns`, `campaigns.route.js:182-194`). `200` só depois do commit.
2. **Confirmação forte** (`POST /api/auth/account/delete`, corpo estrito `{ confirm: 'EXCLUIR', password?, email?, transfers? }`):
   - `confirm` tem de ser `EXCLUIR` (após `trim` + maiúsculas no cliente; servidor compara literal `EXCLUIR`);
   - conta **com senha** (`hasPassword=true`) → `password` obrigatória (`401 invalid_credentials`);
   - conta **só-Google** (`hasPassword=false`) → `email` obrigatório, comparado após `trim().toLowerCase()` (`401 email_mismatch`); **sem** ida ao Google (DE-03);
   - `transfers`: mapa `campaignId → newGmUserId` cobrindo **todas** as mesas em que é `gm` com `memberCount > 1` (mesma regra do `POST /campaigns/:id/transfer-gm` — alvo precisa ser `player` da mesa); ausente/incompleto → `409 transfer_required`; alvo inválido → `409 transfer_invalid`; estado mudou entre o `GET …/impact` e o `POST` → `409 membership_changed`.
3. **Regras de dados (E1 R1–R7), na mesma transação:**
   - **R1 — identidade some sempre:** `users` (nome, e-mail, hash, identidades), todas as `sessions`, `auth_tokens`, `user_identities`, `memberships`, `invites` criados pelo usuário (inclusive convites pendentes a terceiros), `statblocks` + `statblock_shares`, `password_resets` legado (se houver linha). O e-mail fica **livre na hora** para uma conta nova.
   - **R2 — personagens/fichas/retratos** do usuário (em qualquer mesa) saem por `ON DELETE CASCADE`; arquivos de retrato apagados após o commit.
   - **R3 — jogador que sai:** a mesa continua; apaga `events` em que `actor_user_id = usuário` (mensagens, rolagens, hp etc.) **naquelas** campanhas em que ele era `player`; apaga `rolls` dele nelas; `combatants.character_id` → `NULL` (já existia). Sussurros (enviados **ou** recebidos) do usuário saem em **todas** as campanhas.
   - **R4 — GM único (`memberCount = 1`):** a campanha inteira é apagada pela cascata de `DELETE /campaigns` (incluindo arquivos após o commit).
   - **R5 — GM com outros membros:** transfere o papel ao escolhido (`memberships` do alvo → `gm`; a membership do antigo sai); a mesa **fica como está** — notas, sessões, handouts, rolagens, mensagens e combate continuam, com a **autoria anonimizada** (`notes.created_by`, `campaign_sessions.created_by`, `combat_sessions.created_by`, `events.actor_user_id`, `rolls.user_id` → `NULL`; o feed/notas renderizam **«Conta excluída»** quando o ator é nulo); o personagem/NPCs/convites/sessões do antigo saem.
   - **R6 — nunca se apaga dado de terceiro** (fichas, mensagens, rolagens, notas e sessões dos outros; mesas que continuam; NPCs de outros donos).
   - **R7 — o que não é apagado e é dito na tela:** cópias de segurança (expiram em até 90 dias), registros técnicos **sem PII** e o e-mail de confirmação (1×, sem token, best-effort).
4. **FKs — migração 014 (`modelo-auth.md` §3):** reconstrói `events` (`actor_user_id … ON DELETE SET NULL`), `rolls` (`user_id` nullable + `ON DELETE SET NULL`), `notes`/`campaign_sessions`/`combat_sessions` (`created_by` nullable + `ON DELETE SET NULL`), `invites` (`used_by … ON DELETE SET NULL`, + colunas do convite por e-mail da ADR-0020). `sessions`, `memberships`, `characters`, `uploads`, `statblocks`, `statblock_shares`, `invites.created_by`, `auth_tokens`, `user_identities` seguem `ON DELETE CASCADE`.
5. **E-mail e sessão depois do commit:** envia `account_deleted` (assunto «Sua conta no Mestral foi excluída», sem token, links `/criar-conta` e `/privacidade`; texto do E1 §4) ao e-mail da conta — best-effort; falha → `emailSent:false`, **sem** desfazer. Resposta `200 { deletedAt, emailSent }` + `clearSessionCookie`. WS fecha **4401** no próximo `publish` (sweep do ADR-0011 §5) e qualquer requisição seguinte → `401`. Login com o mesmo e-mail → `401 invalid_credentials` genérico; «esqueci» → `202` sem envio; Google → cria conta nova vazia; cadastro → conta nova vazia.
6. **`onlyUser` (DE-06):** a última conta **pode** se excluir; depois do commit `GET /api/auth/status` → `setupRequired: true` e `/setup`/`/primeiro-acesso` redirecionam para `/criar-conta` (ADR-0021).
7. **Sem `409 last_account`**, sem `deletion_scheduled`, sem cron de expurgo, sem export da conta inteira (DE-04: só o `GET /campaigns/:id/export` existente para o mestre).
8. **Auditoria sem PII:** linha de log `auth.account_delete` com `user_id` (opaco) e `outcome`; `deletedAt` e contadores de mesas transferidas/apagadas — nunca nome, e-mail ou conteúdo.

## Alternativas descartadas

- **Carência de 30 dias com «cancelar exclusão»** (alternativa de DE-01) — exige estado `deletion_scheduled`, cron de expurgo, tela de login «conta em exclusão» e um beco de e-mail (não dá para recadastrar durante a carência); LGPD pede eliminação; a segunda chance já existe antes (aviso + export + 2 travas).
- **Anonimizar a conta em vez de apagar** (manter o `users` como «Conta excluída» com e-mail em hash) — deixa PII residual e impede o e-mail livre; mais simples era só o que o E1 descartou.
- **Apagar o conteúdo autoral do mestre** (DE-02 alternativa) — destrói a crônica do grupo e entrega aos jogadores uma mesa sem caderno/notas/feed; anonimizar preserva o uso por terceiros e cumpre a eliminação da identidade.
- **Re-autenticação no Google para conta só-Google** (DE-03 alternativa) — novo fluxo OAuth de retorno/`state` no momento mais crítico; o e-mail visível + `EXCLUIR` + sessão ativa já é confirmação suficiente (o risco residual está no E1 `04` §7).
- **Bloquear a exclusão da última conta** (`409 last_account`) — deixaria o dono preso dentro da própria conta única; o bootstrap volta pelo cadastro/setup.
- **Transferência obrigatória por `PATCH` em etapas** — duas transações deixariam a mesa sem mestre se a segunda falhasse; a exclusão resolve tudo numa transação.
- **Manter o conteúdo do jogador que sai (mensagens/rolagens)** — o pedido do dono lista mensagens/rolagens/fichas; R3 atende.

## Consequências

- **Positivas:** direito de eliminação atendido na hora e pelo próprio app; nenhum dado de terceiro apagado; mesa sobrevive à saída do mestre com autoria neutra; e-mail livre na hora; última conta não trava o dono.
- **Negativas / custos:** migração reconstrói 6 tabelas (`users`, `events`, `rolls`, `notes`, `campaign_sessions`, `combat_sessions`) + `invites`; a rotina de exclusão é uma transação longa (cascatas + anonimização) que precisa ser testada em falha; o feed/notas ganham o rótulo «Conta excluída» no cliente (U5); `rolls.user_id` deixa de ser `NOT NULL` (queries/índices existentes seguem funcionando).
- **Riscos:** (a) `DELETE FROM users` falhar por FK esquecida → o teste de exclusão nos 4 cenários (jogador / mestre com outros / mestre único / misto) tem de rodar contra o schema real; (b) corrida entre o `impact` e o `delete` → `409 membership_changed` + reconferência (E1 F-05); (c) arquivos de retrato órfãos se o processo cair entre commit e `unlink` → mesma postura de `DELETE /campaigns` (aceito; retrato órfão é inócuo).
- **Testes (U6):** os 36 ED (AC-143…AC-178) + os cenários MED-EXCLUSAO; falha no meio da transação → nada apagado (`GET /me` segue `200`); segunda chamada com cookie antigo → `401`; WS de outro contexto → `4401`; e-mail com duplo (sucesso e falha); `onlyUser` → `setupRequired:true`; última conta excluída → `/setup` → `/criar-conta`.

## Não decidido aqui / não verificado

- **Canal de contato oficial** (DE-05) — pendente do dono; o e-mail `account_deleted` e a Política citam a Política de Privacidade até haver endereço.
- Posição do dono sobre DE-01…DE-03/DE-06 (recomendações adotadas; marcadas no checklist de `arquitetura-auth.md` §8).
- Portabilidade plena da conta (export da conta inteira) — fora; só o export por campanha (mestre).
- Limpeza de cópias de segurança em menos de 90 dias — política vigente da Política de Privacidade (`Legais.jsx`).

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` §3 (`/api/auth/account/impact`, `/api/auth/account/delete`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\modelo-auth.md` §3 (migração 014, FKs) e §4 (matriz de destino dos dados)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md` §0–§5
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0011-sessao-auth.md` · `ADR-0017-recuperacao-senha-email-resend.md` · `ADR-0020-convite-por-email.md` · `ADR-0022-conta-membros-e-sessao-expirada.md`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Legais.jsx` §6/§7 (texto do E3)
