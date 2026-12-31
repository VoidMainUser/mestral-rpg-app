# ADR-0022 — Conta e membros: `GET /api/auth/me` com provedores, `set-password`, transferência de GM, sair da campanha e sessão expirada com `voltar` seguro

- **Status:** **adotada** — decisão do dono (escopo aprovado, 30/12/2026), ratificada pelo arquiteto no card U4; DM-03 (`set-password`) adotada como recomendação, **confirmada pelo dono em 31/12/2026**.
- **Data:** 2026-12-30
- **Decisores:** dono (escopo) · technical-architect (card U4)
- **Contexto de origem:** card U4 (acréscimo de escopo, 17:29); `ux\21-conta-membros\01-summary`, `02-analysis\01-onde-vive-ia-e-mapa-telas.md` §6, `02-fluxos-e-estados.md`, `07-decisoes-abertas.md` DM-01…DM-07, `08-handoff-ui-u5-u6.md` §3, `deltas-para-U4-U5-U6.md` §2–§3; `ux\08` AC-253…AC-310 (MC-01…MC-58); `app\server\src\routes\campaigns.route.js:104-121,206-224` (`GET /campaigns/:id`, `DELETE …/members/:userId`); `app\web\src\context\AuthContext.jsx:45-76`, `api.js` (`noAuthRedirect`).
- **Evidência:** `[V]` código citado; `[D]` decisão desta ADR.

## Contexto

- O app não tem tela de conta; `GET /api/auth/me` devolve só `{ id, email, name }` (`auth.route.js:80-82`) e não diz se a conta tem senha ou Google — sem isso `/conta` não consegue se adaptar (só-senha, só-Google, ambos).
- Não existe rota para **definir** senha em conta só-Google (só `change-password`, que exige a senha atual, e o «esqueci» por e-mail).
- O jogador **não** pode sair da campanha (`ADR-0012:37` deixou fora) e não existe **transferir GM** fora do fluxo de exclusão (E1 §6.4); hoje só o `DELETE /campaigns/:id/members/:userId` (GM remove) e `DELETE /campaigns/:id` existem (`campaigns.route.js:169-224`).
- O cliente trata 401 com toast e sem `voltar`/`perdidos`; o `voltar`/`next` precisa de uma regra única contra open redirect, e o Google não tem mais callback de servidor (ADR-0016).
- `Get /api/campaigns/:id` já devolve `members: [{ userId, name, role, joinedAt }]` a qualquer membro — a lista de Membros para o jogador não precisa de API nova.

## Decisão

1. **`GET /api/auth/me` (estendida, aditiva):** `{ user: { id, email, name, hasPassword, hasGoogle } }` — `hasPassword = password_hash IS NOT NULL`, `hasGoogle = existe user_identities (provider='google')`; **sem `role`** (ADR-0021 §1). Mesmo DTO `user` nas respostas de auth que o devolvem (`login`, `verify-email`, `google`, `set-password`, `change-password`; `register`/`forgot` não devolvem `user`).
2. **`POST /api/auth/set-password` (nova; DM-03 = sim, confirmada pelo dono em 31/12/2026):** `requireAuth` + `Origin`; família **sensível** (120/min por usuário); corpo estrito `{ newPassword: string 10–200 }`; só com `hasPassword=false` → senão **`409 password_set`**; grava `password_hash` (Argon2id), **revoga todas as sessões do usuário** e abre uma nova no cookie (a sessão atual é renovada); resposta `200 { user, hasPassword: true }`. Sem `currentPassword` (a prova é a sessão). `POST /api/auth/change-password` em conta só-Google → **`409 password_not_set`**.
3. **`POST /api/campaigns/:campaignId/transfer-gm` (nova):** `requireAuth` + `requireGm` + `Origin`; escrita padrão (300/min por usuário); corpo estrito `{ toUserId: uuid, leave?: boolean }`. Em transação `IMMEDIATE`: alvo tem de ser membership `player` da mesma campanha (senão `404 not_found`; campanha inexistente/`não-membro` → `404 campaign_not_found`, pelo `requireGm`); alvo → `gm`; chamador → `player`, ou a membership do chamador é **removida** se `leave:true`; **nunca 0 `gm`**. Resposta `200 { campaign, members, left }` (mesmos DTOs de `GET /campaigns/:id`). **Sem evento no feed.** Retry depois do sucesso: chamador já não é `gm` → `403 forbidden` (ou `404 campaign_not_found` com `leave:true`). Erros: `400 invalid_input`, `403 forbidden`, `404 campaign_not_found`, `404 not_found`, `429`. WS: o sweep a cada `publish` já corta/ajusta a entrega (ADR-0011 §5); o novo GM passa a receber como `gm` na próxima publicação.
4. **`DELETE /api/campaigns/:campaignId/memberships/me` (nova):** `requireAuth` + `requireMember` + `Origin`; sem corpo; se `role='gm'` → **`409 gm_must_transfer`**; não-membro → `404 campaign_not_found`; apaga **só** a própria membership → `204`. **Sem evento no feed.** Personagens, fichas e falas **ficam** (DM-06(a) = estado atual do servidor; `DELETE …/members/:userId` intocado). WS corta na próxima publicação.
5. **`DELETE /api/campaigns/:campaignId/members/:userId`** — **não muda** (`400` se for a si mesmo, `404 not_found`, `204`, personagens ficam; `campaigns.route.js:206-224`).
6. **Sessão expirada no cliente (contrato, não é rota):** `401 unauthorized` em qualquer `/api/*` com `!noAuthRedirect` e WS `4401` disparam o evento global → **sem toast**; contar a fila (`contarFila`) **antes** de `limparLocal(uid)`; `replaceState('/entrar?motivo=sessao&voltar=' + encodeURIComponent(pathname+search) + (perdidos ? '&perdidos=' + N : ''))`; `user=null`, `campanhas=[]`; ignorar se `user` já é `null` ou se a rota já é `/entrar`. **Não** disparam: rede/offline, `5xx`, `403`, `404`, `429`, `401 invalid_credentials`. `/api/*` continua `401 { error: 'unauthorized' }` em JSON. Boot (`/auth/me` com `noAuthRedirect`): `401` = sem sessão; em rota autenticada → `/entrar?voltar=…` **sem** `motivo`.
   - **`voltar` seguro (regra única):** caminho interno começando em `/`, **≤ 512** chars, sem `//`, sem esquema (`http:`, `https:`, `javascript:`), **não** `/api/*`, **não** rota de auth (`/entrar`, `/criar-conta*`, `/esqueci-senha*`, `/redefinir-senha`, `/confirmar-email`, `/conta/excluida`, `/setup`, `/primeiro-acesso`) e não `/`; inválido → `/campanhas`. Aplica-se no `/entrar` (senha e Google) e após `verify-email`; no login por Google GIS o `voltar` é lido da query do SPA no cliente (não há `state` de servidor — ADR-0016 §7). `perdidos` é inteiro 1–99; `motivo`/`perdidos` saem da URL por `replaceState` após o anúncio; `voltar` fica até o login.
   - **`/api/auth/logout`:** `204` idempotente; o cliente só sai/limpa cache, fila e snapshot **depois** do `204`; em rede/`5xx`/`429` mantém tudo e mostra «Não foi possível sair agora. Nada mudou. Tente de novo.» (F-04/MC-10).
7. **Membros e `/c/:id/campanha`:** `GET /api/campaigns/:id` já devolve membros a qualquer membro; `⚙ Campanha` visível a todos (DM-02(a): jogador só vê Membros; `Convites` e `Ajustes` seguem `gm`). É regra de roteador/UI (U5), sem mudança de API.
8. **Exclusão de conta usa a mesma regra** de `transfer-gm` para o mapa `transfers` (alvo `player`, transação, nunca 0 `gm`) — ADR-0019 §2.
9. **OG/meta** e títulos de aba: fechados em ADR-0021 §7; `App.jsx` mantém o sufixo ` · Mestral RPG` (ADR-0021/AC-249).

## Alternativas descartadas

- **Exigir `currentPassword` em `set-password`** — a conta não tem senha; a prova de posse é a sessão válida (e o Origin/CSRF); exigir e-mail de reset seria um desvio de 2 telas (DM-03 alternativa).
- **Reemitir sessão no `/join`** — já decidido fora (ADR-0012 alternativa); o usuário já tem sessão.
- **Rota `POST /api/campaigns/:id/leave`** (nome do comentário original do card) — adotado **`DELETE …/memberships/me`** (o delta do M1, já referenciado nos ACs MC-33/38/45 e no `deltas-para-U4-U5-U6.md`); o método expressa «sair do meu próprio vínculo». Delta de nomenclatura registrado no contrato §1.
- **Um endpoint para «minha conta» (`PATCH /api/auth/me`)** — trocar e-mail/avatar está fora do escopo; nada a editar.
- **Guardar `voltar` num cookie/estado no servidor** — desnecessário (GIS não tem callback de servidor); a regra de sanitização vive num módulo do cliente, testável.
- **Sessão expirada via toast sem `voltar`** (comportamento atual) — o usuário perde o lugar; o M1 exige `voltar` + `perdidos`.
- **`403` do `set-password` quando já tem senha** — `409 password_set` distingue conflito de estado de autorização (a UI usa para trocar a oferta por [Trocar senha]).

## Consequências

- **Positivas:** a pessoa sai da mesa e o mestre passa o papel sem apagar nada; conta só-Google ganha senha sem passar pelo e-mail; `/conta` reflete o tipo real de conta; 401 vira um único fluxo com retorno seguro; zero tabela nova (só lógica de `memberships` + `AuthContext`).
- **Negativas / custos:** `GET /api/auth/me` e `publicUser` mudam (testes de auth ajustados em U5); `AuthContext.on401` reescrito; `Campanha.jsx` (Membros) reescrito (U5); `set-password` entra (DM-03 confirmada pelo dono em 31/12/2026; a rota e a tela existem)
- **Riscos:** (a) transferência concorrente (alguém sai entre a leitura e a escrita) → tudo em transação `IMMEDIATE` com checagem de `memberships` dentro dela; (b) open redirect via `voltar` → regra única no cliente + teste de casos maliciosos (`//evil`, `https://evil`, `/api/...`, `/entrar`); (c) `voltar` em rota que existe no SPA mas não na API — só é usada como destino de navegação.
- **Testes (U6):** `conta.spec` (MC-01…MC-14), `definir-senha.spec` (MC-15…MC-19; DM-03 entra), `membros-mestre.spec` (MC-20…MC-28), `membros-jogador.spec` (MC-29…MC-38), `sessao-expirada.spec` (MC-39…MC-48), `og.spec` (MC-49…MC-53); unidade: transferência atômica (com/sem `leave`, alvo inválido, nunca 0 `gm`), sair como `gm` → 409, `set-password` 409 depois de criada e revoga as outras sessões.

## Não decidido aqui / não verificado

- **DM-02** (⚙ para jogador), **DM-03** (`set-password`) e **DM-07** (campanha arquivada: «mesma regra da ativa + selo») — **confirmada pelo dono em 31/12/2026**. **DM-05** (Sair em `/conta`) e **DM-06** (o que fica de quem sai) — recomendações adotadas e marcadas no checklist (`arquitetura-auth.md` §8).
- Rate limit exato de `transfer-gm`/`memberships/me` (adotada a família de escrita padrão — 300/min por usuário; a UI trata `429` com `Retry-After` em qualquer caso).
- Refetch de campanhas ao voltar o foco para o novo mestre reconhecer o papel (opcional no M1; sem contrato novo).

## Referências

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\auth-v2\contrato-auth.md` §3 (`/api/auth/me`, `/api/auth/set-password`, `/api/campaigns/:id/transfer-gm`, `/api/campaigns/:id/memberships/me`) e §4 (401/`voltar`/`perdidos`)
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\21-conta-membros\deltas-para-U4-U5-U6.md` · `02-analysis\08-handoff-ui-u5-u6.md`
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0011-sessao-auth.md` · `ADR-0012-aceite-convite-conta-existente.md` · `ADR-0016-google-sign-in-gis.md` · `ADR-0019-exclusao-conta.md` · `ADR-0021-papeis-por-campanha-e-landing.md`
