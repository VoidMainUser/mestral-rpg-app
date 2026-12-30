# 09 · Handoff — o que E2, E3, U4 e U5/U6 consomem daqui

- **Card:** E1 · **Data:** 2026-12-30
- **Regra:** cada consumidor lê o que precisa e **não** precisa reler tudo. Este arquivo é um mapa de trabalho, não uma decisão nova.

## 1 · Para o E2 (UI Designer)

**Entregar:** 3 telas novas + 2 deltas, em 360×800 primeiro, 1280×720 depois, nos 2 temas (Escuro padrão / Claro), com contraste AA e alvos do DS «Vela e tinta» (C24…C32 e tokens já existem — U2/U3).

| Tela | ID para os artefatos | Estados que precisam de quadro |
|---|---|---|
| `/conta` | **SC-01** | padrão (senha) · padrão (só-Google) · padrão (ambos) · carregando (esqueleto) · erro de carga · offline |
| `/conta/excluir` | **SC-02** | carregando · padrão (mestre com outros + select «— Escolha —») · **falta** (botão `disabled` + linha «Falta: …») · pronto (botão habilitado) · senha errada (inline) · só-Google (campo e-mail) · `409` (alerta + [Conferir de novo]) · `429` · `5xx` · offline · só jogador · mestre único · sem mesas · última conta |
| `/conta/excluida` | **SC-03** | com e-mail ecoado · sem e-mail (após F5) · com `onlyUser` |
| `/campanhas` (delta) | — | cartão da conta com **[Sua conta]** + [Sair] em 360 e 1280, 2 temas |
| Ajuda → Conta (delta) | — | bloco com **[Sua conta]** a mais, 360 e 1280, 2 temas |

**Reusar do DS:** `.ms-cartao`, `.ms-btn` (`--secundario`, `--destrutivo`, `--48`, `--bloco`), `.ms-campo__entrada`, `.ms-campo__erro`, `.ms-alerta` (`role=alert`), `ap-kicker/ap-h1/ap-h2/meta/nota`, `Dialogo` **não** (não há diálogo), `PublicShell` (marca + tema). O bloco de perigo é uma **seção** com `h2` próprio, separada por espaçamento/divisor (visual é seu), com o texto «Não tem volta» — **não** pode depender de vermelho para significar perigo (texto + ícone opcional). **Não** criar tokens/cores novos sem necessidade; **não** usar modal.
**Medir e registrar:** MED-360, MED-ALVO, MED-FOCO, MED-CONTRASTE (2 temas), MED-TEMA, MED-TECLADO — os alvos e a ordem estão em `05-hierarquia-acessibilidade-360-1280.md` §2–4.
**Não** é seu: rótulo, ordem, aria, copy (estão em `03`/`05`). Mudou algo? Registre no handoff e avise.

## 2 · Para o E3 (artefatos + `ux\08` + `ux\03`)

**Artefatos:**
- Wireframes: 3 telas (**SC-01, SC-02, SC-03**) + os quadros de estado de `SC-02` (mínimo: falta/pronto, senha errada, `409`, só-Google, mestre com outros, mestre único, jogador) + os 2 deltas (E6/E7 `/campanhas`; A1 Ajuda).
- Mockups: `SC-01…SC-03` nos 2 viewports × 2 temas (com os mesmos estados), incluindo o bloco de perigo e o `disabled` + «Falta: …».
- Protótipo: rotas **`#/conta`, `#/conta/excluir`, `#/conta/excluida`**; `#/conta/excluida` na lista de públicas; estado de demo com perfis (senha / só-Google / mestre com outros / mestre único / jogador / sem mesas / única conta) e os erros (`senha errada`, `409`, `429`, `5xx`, offline); o deltas em `#/campanhas` e `#/c/:id/ajuda`.
- `ux\08-criterios-aceite.md`: novo bloco **«2.1.2 Exclusão da própria conta (AC-143…AC-178)»** logo após o bloco do Auth v2 (depois do AC-142, antes de «2.2 Campanhas»), um AC por ED (36), marcando `(ED-xx)` no fim; acrescentar 2 roteiros: **P-70** (fluxo de exclusão como jogador com senha e como mestre com outros) e **P-71** (pós-exclusão: 2º contexto/WS, login genérico, tela final, F5) — na mesma forma dos P-66…P-69.
- `ux\03-arquitetura-informacao.md` (deltas pedidos; **não** feito por mim):
  - §1.4 «Fora do shell»: acrescentar `/conta`, `/conta/excluir`, `/conta/excluida` (público).
  - §3.6 «? Ajuda»: no bloco Conta, acrescentar «**[Sua conta]** → `/conta`»; o resto da Ajuda não muda.
  - §3.7 rotas: linhas novas de `/conta` (SC-01), `/conta/excluir` (SC-02), `/conta/excluida` (SC-03); anotar na linha de `/campanhas` o botão [Sua conta]; na nota «Sair / Conta», dizer que «Sua conta» (fora do shell) é a casa global e que a exclusão vive lá.
  - §8 (estados): linhas de `/conta` e `/conta/excluir` (resumo de `02` §2).
  - §10.1 rotas da aplicação: as 3 rotas.
  - §11 rastreio: a linha «excluir a própria conta» → `ux\15`.
  - **Escopo:** esta lista é pedido funcional do E3; o E3 é dono dos artefatos e decide o próprio alcance (inclusive `ux\04…07`), respeitando o limite de não redesenhar telas fora das 3 novas e dos 2 deltas.

## 3 · Para o U4 (spec técnica)

**Contrato (semântica em `01` §7; nomes à sua escolha, desde que a UX os trate assim):**
- `GET /api/auth/account/impact` (auth): `{ user:{name,email,hasPassword,hasGoogle}, onlyUser, memberships:[{campaignId,name,role,memberCount,willDeleteCampaign,transferCandidates:[{id,name}],myCharacters:[{id,name}]}] }`. Sem e-mail de outros membros; nunca expor o próprio `userId` como candidato.
- `POST /api/auth/account/delete` (auth + `Origin`; rate limit na família sensível — sugestão 5/min por usuário, com `429`+`Retry-After`): corpo **estrito** `{ confirm:'EXCLUIR', password?, email?, transfers? }`. `password` obrigatório se `hasPassword`; `email` obrigatório se `!hasPassword` (comparar `trim().toLowerCase()`); `transfers` = `{campaignId: newGmUserId}` para **todas** as mesas `gm` com `memberCount>1`.
- Respostas: `200 {deletedAt, emailSent}` + `Set-Cookie` expirando `mestral_sid`; `400 invalid_input`; `401 invalid_credentials` (senha) / `401 email_mismatch` / sessão; `409 transfer_required` · `409 transfer_invalid` · `409 membership_changed` (mudou entre a carga e o envio; a tela refaz o impacto); `429`; `5xx`.
- **Transação única**: nada de apagar em etapas; `200` só depois de commit de tudo.

**Regras de dados (a matriz é `02` §0.1 — o U4 é dono da implementação):**
- **FKs que hoje impedem um `DELETE FROM users`:** `events.actor_user_id` (`REFERENCES users(id)` sem `ON DELETE`), `invites.used_by`, `rolls.user_id NOT NULL` (`modelo-dados.md:55,59,103`). Precisa de migração/rotina: anular `events.actor_user_id` (R5) ou apagar as linhas (R3); apagar `invites` criados; `invites.used_by` do usuário → `NULL`; `rolls`/`messages` legados conforme R3/R5 (`messages` legado não tem mais leitor — pode sair junto).
- Jogador (R3): apagar seus `events` (mensagens, rolagens, sussurros, hp), `rolls`, `characters`, `uploads`/arquivos (após commit), `statblocks`+shares, `memberships`, `sessions`; **não** tocar `campaigns`, `notes`/`campaign_sessions` (são do mestre), `characters` dos outros; `combatants.character_id` → `SET NULL` (já existe).
- Mestre com outros (R5): **trocar o papel** (nova operação; hoje não existe rota para transferir GM): `memberships` do escolhido → `role='gm'`, remover a do antigo; manter `campaigns`, `notes`, `campaign_sessions`, `combat_*`, `events` (anular `actor_user_id` do antigo; o feed/notas renderizam «Conta excluída» quando o ator é nulo); apagar o personagem/statblocks/convites/sessões dele; sussurros com ele → apagar.
- Mestre único (R4): apagar a campanha como `DELETE /api/campaigns` (cascata + arquivos após commit — `referencia.md:45`).
- Conta (R1): `users`, `sessions` todas, tokens/links pendentes (redefinição/verificação/Google), convites criados, `password_resets`/tabelas de identidade do U1.
- **`onlyUser`** → depois do commit, `auth/status` responde `setupRequired:true` (sem apagar nada além da conta; a mesa, se era única, já saiu por R4).
- **E-mail:** 1 mensagem via Resend **depois** do commit (best-effort; falha → `emailSent:false`, sem desfazer); conteúdo em `03` §4; remetente `nao-responda@mestral-rpg.com.br`; sem token; sem `Reply-To`.
- **Sessões/WS:** sessões apagadas (ou `revoked_at`); WS: o sweep por `publish` já fecha 4401 (`ADR-0011:29`); garantir que conexões da sala são derrubadas na próxima publicação e que requisições seguintes dão `401`.
- **CSRF/Origin/rate limit:** o hook global (`contrato-api.md:469`, `ADR-0011:23-25`) cobre `POST`; `GET /impact` é leitura autenticada comum (sem cache: `Cache-Control: no-store` — tem nomes/e-mails).
- **CORS/CSP:** nada novo; sem terceiros.
- **Textos legais (obrigatório no escopo do U4, não é opcional):** atualizar `Legais.jsx` §6 (retirada da frase «use o canal de contato abaixo» → descrever o autoatendimento `Sua conta → Excluir minha conta`; prazo imediato; cópias até 90 dias; o que fica anonimizado) e §7 (direitos: acrescentar «excluir a conta pelo próprio app»); revisar `Termos` (`Legais.jsx:159`); publicar o canal oficial quando DE-05 for respondida. **Sem isso a Política continua mandando para um canal inexistente.**

**Decisões assumidas (mudam o contrato se o dono discordar):** DE-01 imediato · DE-02 conteúdo do mestre fica anonimizado · DE-03 e-mail+EXCLUIR (sem re-auth Google) · DE-04 só export existente · DE-05 canal pendente · DE-06 última conta permitida.
**Testes que o U4/U6 devem prever:** os 36 ED de `07` (contrato + e2e) + os cenários de MED-EXCLUSAO (jogador / mestre com outros / mestre único / misto / só-Google / única conta), transação em falha (nada apagado), `401` de sessão antiga, WS 4401, e-mail com duplo (sucesso e falha).

## 4 · Para o U5/U6 (implementação, quando o dono mandar)

Ordem sugerida: (1) migração/rotina de anonimização + rota `impact`; (2) rota `delete` transacional + transferência de GM + revogação de sessão; (3) as 3 telas + deltas (`/campanhas`, Ajuda); (4) e-mail via Resend; (5) textos legais (`Legais.jsx`); (6) e2e dos 36 ED.

**Pendências que podem travar o U5:** credenciais/DNS do e-mail (U1 D-02) para o ED-32; canal oficial (DE-05) para o texto do e-mail; decisão do dono sobre DE-01/02/03 para o contrato.

## 5 · Riscos de integração (avisos)

- **Nada de reaproveitar `E6`/A1** para desenhar exclusão de conta sem o delta de [Sua conta]: quem só olhar os wireframes antigos não encontra a porta.
- **Ajuda hoje aponta «Trocar senha» para `/redefinir-senha`** (`Ajuda.jsx:111`) — ver `01` §4.2; não é meu escopo corrigir, mas o E3 deve decidir se ajusta no mesmo passe.
- **`/campanhas` tem uma nota** «Sair é o único lugar de sair da conta» (`Publicas.jsx:592`) — continua verdade; o delta [Sua conta] não muda isso.
- **`ux\08` já tem AC-107…AC-142 do Auth v2**: numerar os novos **depois** (AC-143+) para não renumerar nada e não criar colisão.
- **`router.js`**: `/conta` e `/conta/excluir` são autenticadas (lista de protegidas/`voltar`); `/conta/excluida` entra em `publicas` (`router.js:97`). O `App.jsx` precisa dos títulos das 3 rotas.

SOURCES (NAVEGAÇÃO — ANÁLISE)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\01-onde-vive-e-mapa-telas.md
 -> Rotas, telas, deltas e API esperada
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md
 -> Matriz de dados (o que apagar/anonimizar) e fluxos
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\05-hierarquia-acessibilidade-360-1280.md
 -> Estrutura/foco/alvos para o E2 medir
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\07-criterios-aceite-ed.md
 -> ED-01…ED-36 a virar AC-143…AC-178
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\08-decisoes-abertas.md
 -> DE-01…DE-06 e o que bloqueia o U4
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\02-api-dados-e-legal-hoje.md
 -> FKs, rotas, retenções e textos legais citados
