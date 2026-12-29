# ADR-0012 — Aceite de convite com conta existente: rota mínima `POST /api/invites/:token/join`

- **Status:** **adotada** — decisão do arquiteto na abertura da Fase B, conforme recomendação do Gate 0 aprovada pelo dono em 29/12/2026.
- **Data:** 2026-12-29
- **Decisores:** technical-architect (card B1); recomendação aprovada pelo dono (`gate-0\relatorio.md` §3 item 5)
- **Contexto de origem:** card B1; `ux\09-revisao-critica.md` R-04; `gate-0\relatorio.md` §2.3 e §3 item 5; `ux\03-arquitetura-informacao.md` §7 (visitante com conta); `ux\02-jornadas.md` (J01/J11); protótipo `ux\07` (`#/convite/:token`, `#/convite/:token/aceitar`).
- **Evidência:** `[V]` = lido no original; `[D]` = decisão desta arquitetura.

## Contexto

- O convite do original é **só para conta nova**: `POST /api/invites/:token/accept` cria usuário e, se o e-mail já existe, responde `409 email_taken` (`[V]` `invites.route.js:147-197`; `auth.js:25-41`). Não existe rota de aceite para quem já está logado.
- O protótipo (A11/R-04) transformou o beco em algo honesto: com sessão ativa na prévia, avisa o limite e oferece «Entrar nesta mesa» (que hoje só leva a `/entrar`/`/campanhas`); no erro do aceite, oferece «Copiar mensagem para o mestre». Mas quem já tem conta de outra mesa continua precisando de dois passos e de um novo link.
- O Gate 0 recomendou **incluir na Fase B uma rota mínima** «entrar na mesa com convite válido estando logado», e o dono aprovou a recomendação (`gate-0\relatorio.md` §3 item 5). O dono também adiou as outras cinco mudanças de servidor listadas em `ux\02` (só o aceite logado entra).
- Restrições: o convite continua sendo **sempre `player`** (`001-init.sql:43`), de uso único, com expiração e revogação; o vínculo a uma mesa é a linha em `memberships` (PK `campaign_id,user_id`, `role`); não pode revelar a existência de campanhas a quem não é do convite; CSRF do ADR-0011.

## Decisão

1. **Nova rota `POST /api/invites/:token/join`** (requer sessão; não exige membership):
   - valida o convite (`token_hash`, não revogado, não usado, não expirado) → senão `404 invite_invalid`;
   - se o usuário **já é membro** daquela campanha → `200 { campaignId, campaignName, role, alreadyMember: true }` (não consome o convite; idempotente, sem evento);
   - senão, em **transação imediata**: marca `invites.used_at/used_by` (UPDATE condicional; 0 linhas → `404 invite_invalid`, corrida perdida) e insere `memberships (campaign_id, user.id, 'player', agora)` → `200 { campaignId, campaignName, role:'player', alreadyMember: false }`;
   - **não** cria usuário, **não** emite novo cookie (mantém a sessão atual), **não** grava evento no feed (não há tipo para isso e o feed é de jogo);
   - `Origin` obrigatório/igual ao `Host` (escrita autenticada — ADR-0011); rate limit de escrita padrão.
2. **A rota antiga permanece:** `POST /api/invites/:token/accept` continua criando conta nova e devolvendo `409 email_taken` quando o e-mail existe. O cliente decide qual chamar: **sem sessão** → `/accept`; **com sessão** → `/join`. A prévia pública (`GET /api/invites/:token`) **não muda** (`{ campaignName, role, expiresAt }`); o cliente descobre a sessão por `GET /api/auth/me`.
3. **UX (sem redesenho):** a prévia `/convite/:token` com sessão ativa mostra «Entrar nesta mesa» (substitui o aviso de limite que existia no protótipo) → `POST /join` → `/c/:campaignId/mesa`; `404 invite_invalid` → a mesma tela de convite inválido; offline/rede → «precisa de conexão» (não enfileira). O fluxo sem sessão fica idêntico (aceitar → criar conta → direto na Mesa; ou «Já tenho conta — entrar» → `/entrar` → volta ao convite). O texto «O convite cria uma conta nova nesta mesa» continua correto para o aceite sem sessão; a tela de erro `409 email_taken` mantém a dica «Use Entrar» (que, logado, termina no `/join`).
4. **Idempotência:** natural — convite usado pelo mesmo usuário → `alreadyMember: true` (o convite já foi consumido ou o usuário já era membro); retry de rede nunca duplica membership (PK) nem consome dois convites.
5. **Sem migração:** usa `invites.used_at/used_by` e `memberships` como estão. Nenhum campo novo.

## Alternativas descartadas

- **Manter só «copiar mensagem para o mestre»** — não resolve o problema (o mestre precisa gerar outro link e o jogador repetir); o Gate 0 recomendou fechar de verdade.
- **Estender `POST /api/invites/:token/accept` para aceitar sessão** — mistura dois fluxos com pré-condições diferentes (cria usuário × usa usuário existente), complica a validação do corpo (`email/name/password` obrigatórios) e o tratamento de erros; uma rota pequena e separada é mais clara e testável.
- **Fazer login automático no `/join` (reemitir cookie)** — desnecessário (o usuário já tem sessão) e aumenta superfície de sessão; não emite cookie.
- **Trocar e-mail no aceite / mesclar contas** — fora do escopo; risco de segurança.
- **Convidar só por e-mail (convite nominal)** — muda o modelo de convite por link (token) e a UX aprovada; não é necessário.
- **Criar evento `member_joined` no feed** — o feed é de jogo; adicionar tipo de evento exigiria migração para um ganho nulo.
- **Deixar o jogador sair da campanha** (pedido irmão adiado no Gate 0) — continua fora.

## Consequências

- **Positivas:** fecha o beco do visitante com conta (R-04) em 1 passo; jogador de outra mesa entra sem criar segunda conta; reutiliza validação de convite e `memberships` existentes; idempotente por natureza.
- **Negativas / custos:** +1 rota (76 no total) e +1 arquivo de rota (`join.route.js`); o cliente precisa escolher entre `/accept` e `/join`; a prévia com sessão passa a mostrar ação que o protótipo não tinha (substitui o aviso de limite — é a mesma tela, sem redesenho).
- **Segurança:** não vaza campanha (404 `invite_invalid` para convite inválido mesmo com sessão; membro de outra mesa não descobre nada além do que o token válido já mostra na prévia pública); `Origin` + `SameSite` protegem a escrita; rate limit de escrita.
- **Testes (B2/B4):** novo membro entra e vira `player`; já membro → `alreadyMember`; convite revogado/expirado/usado por outro → 404; sem sessão → 401; Origin errado → 403; convite usado não vira membership duas vezes; UI: visitante logado em outra mesa vê «Entrar nesta mesa» e cai na Mesa.

## Não decidido aqui / não verificado

- Notificação ao mestre de que alguém entrou (não há e-mail/push; a lista de Membros mostra `desde`).
- Se o jogador já está na mesa e usa um segundo link: não consome o convite (decidido acima).
- acessibilidade/medição da tela com sessão (o protótipo já tinha o estado; B3/B4 revalidam).

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-app\server\src\routes\invites.route.js:137-197` · `server\src\auth.js:25-41` · `server\migrations\001-init.sql:39-51` — base.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\09-revisao-critica.md` R-04 · `gate-0\relatorio.md` §2.3 e §3 item 5.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` §3.1 · `paridade-escopo.md` linha 4.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0011-sessao-auth.md`.
