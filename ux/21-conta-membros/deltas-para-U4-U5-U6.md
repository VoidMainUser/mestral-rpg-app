# Delta curto e operacional — M1 para U4, U5 e U6

- **Card:** M1 · **Data:** 2026-12-30 · **Fonte:** `01-summary\resumo-ux.md` + `02-analysis\01…08`. Este arquivo é para colar no card do U4/U5/U6 — não substitui a leitura de `02-analysis\01-onde-vive…` §6 e `02-analysis\02-fluxos-e-estados.md` §1.
- **Telas:** CM-01 `/conta` · CM-02 `/conta/definir-senha` (condicional a DM-03) · CM-03 `/c/:id/campanha` (membros, visão mestre) · CM-04 mesma rota (visão jogador) · CM-05 `/entrar?motivo=sessao` (estado de AV-01) · **CM-OG** `<head>` + `/og/mestral-rpg-1200x630.png`.

## 1 · Rotas e query

| Item | Valor |
|---|---|
| Novas rotas | `/conta` (autenticada, fora do shell), `/conta/definir-senha` (autenticada, fora do shell; só com DM-03) |
| Rota que muda de acesso | `/c/:id/campanha` → passa a aceitar **membro** (gm e player); `/c/:id/campanha/convites` e `/c/:id/campanha/ajustes` → continuam **só gm** |
| `router.js` | `ROTAS` += `/conta`, `/conta/definir-senha`; `casarRota`: `seg[0]==='conta'` → nome `conta` / `conta-definir-senha`; `checarAcesso`: `rotaGm` só para `aba==='campanha'` com `sub==='convites' \| 'ajustes'`; `campanha` sem `sub` = Membros, liberado a membro |
| `⚙ Campanha` | visível a **todos** os membros (`Shells.jsx`); para jogador abre `/c/:id/campanha` (Membros) sem sub-abas |
| `App.jsx` títulos | «Sua conta» (`conta`), «Definir senha» (`conta-definir-senha`), «Membros» (`campanha`) |
| `/entrar` query | `motivo=sessao` (+ `voltar` interno ≤ 512, + `perdidos=1..99`); `motivo`/`perdidos` saem da URL por `replaceState` após anunciar; `voltar` fica até o login; `voltar` inválido/auth/`/` → `/campanhas` |
| `publicas` do router | inalterado (`/conta/excluida` fica com E1) |

## 2 · API (contrato — proposta ao U4)

| # | Rota | Auth | Pedido | Resposta | Erros tratados |
|---|---|---|---|---|---|
| 1 | `GET /api/auth/me` (estendida) | auth | — | `{ user: { id, email, name, hasPassword, hasGoogle } }` (aditivo, **sem** `role`) | `401` → sessão |
| 2 | `POST /api/campaigns/:campaignId/transfer-gm` (**nova**) | GM + `Origin` | `{ toUserId: uuid, leave?: boolean }` (Zod estrito) | `200 { campaign, members, left }`; transação: `gm→player` no chamador, `player→gm` no alvo, e `leave` apaga a membership do chamador; nunca 0 `gm`; sem evento no feed | `400`, `403`, `404 campaign_not_found`, `404 not_found` (alvo não é `player` da mesa), `429`, `5xx`; retry após sucesso → `403` (ou `404` com `leave:true`) |
| 3 | `DELETE /api/campaigns/:campaignId/memberships/me` (**nova**) | membro + `Origin` | — | `204` (apaga só a própria membership); **só `player`** | `403` (Origin), `404 campaign_not_found` (não-membro), `409 { error: 'gm_must_transfer' }`, `429`, `5xx` |
| 4 | `POST /api/auth/set-password` (**nova, só com DM-03**) | auth + `Origin`; 120/min sensível | `{ newPassword: string 10–200 }` | `200 { user, hasPassword: true }` + cookie novo; revoga as **outras** sessões; só com `hasPassword=false` | `400 invalid_input`, `401` (sessão), `409 password_set`, `429`, `5xx` |
| 5 | `DELETE /api/campaigns/:campaignId/members/:userId` (existe) | GM | — | `204`; não remove a si mesmo (`400`); personagens ficam | `403`, `404 not_found`, `429` |
| 6 | `POST /api/auth/logout` (existe) | pública | — | `204` idempotente | — |
| 7 | `GET /api/campaigns/:campaignId` (existe) | membro | — | `{ campaign, members:[{userId,name,role,joinedAt}] }` | `404 campaign_not_found` → `/campanhas` |

**Regras fixas:** `Origin` obrigatório em toda escrita; `401` = sessão invalidada **antes** do handler (ação não rodou); `403` ≠ sessão; `404 campaign_not_found` ≠ sessão; `transfer-gm` e `memberships/me` sem evento no feed; WS corta a entrega na próxima publicação (membership revalidada — `ADR-0011:29`); E1 (`transfers` de `POST /api/auth/account/delete`) usa a mesma regra de nova `gm`.

## 3 · Cliente — regras de sessão expirada (CM-05)

1. Dispara: `401 unauthorized` (qualquer `/api/*` com `!noAuthRedirect`) e WS `4401`. **Não** dispara: rede/offline, `5xx`, `403`, `404`, `429`, `401 invalid_credentials` (login e troca de senha usam `noAuthRedirect`).
2. Em `AuthContext.on401`: **sem toast**; contar fila (`contarFila(lerFila(uid))`) **antes** de `limparLocal(uid)`; `replaceState('/entrar?motivo=sessao&voltar=' + encodeURIComponent(pathname + search) + (perdidos ? '&perdidos=' + perdidos : ''))`; `user=null`, `campanhas=[]`; ignorar se `user` já é `null`; ignorar se a rota já é `/entrar`.
3. Em `/entrar` (AV-01): aviso `role="status"` com «Sua sessão expirou.» + «Entre de novo para continuar.» + «Depois de entrar, você volta para onde estava.» (se `voltar`) + linha de `perdidos` (N=1: «Você tinha 1 item ainda não enviado — ele não foi entregue.»; N≥2: «Você tinha {N} itens ainda não enviados — eles não foram entregues.»); foco no `h1`; sanitizar `voltar`; remover `motivo`/`perdidos` da URL; após login, `navigate(voltar || '/campanhas')`.
4. Handlers de ação: se `err.status === 401` (sessão), **não** renderizar alerta próprio (o redirect prevalece). `401 invalid_credentials` continua erro de campo.
5. Boot (`/auth/me` com `noAuthRedirect`): `401` = sem sessão (silencioso) — em `/` mostra a landing (H1); em rota autenticada → `/entrar?voltar=…` sem `motivo`.

## 4 · Deltas de código (U5)

| Arquivo | O que fazer |
|---|---|
| `app\web\src\router.js` | rotas/`casarRota`/`checarAcesso` (§1) |
| `app\web\src\App.jsx` | casos `conta`, `conta-definir-senha`; títulos (§1) |
| `app\web\src\context\AuthContext.jsx` | `on401` sem toast; `perdidos`; ordem contar→limpar (§3) |
| `app\web\src\api.js` | conferir `noAuthRedirect` onde precisa; `/join` **não** usa `noAuthRedirect` |
| `app\web\src\screens\Publicas.jsx` | `Entrar`: aviso com `voltar`/`perdidos`, sanitização, `replaceState`, foco no `h1`; `Campanhas`: [Sua conta] antes de [Sair]; `TrocarSenha`: só-Google → [Definir senha] se DM-03 |
| `app\web\src\screens\Ajuda.jsx` | `:111` [Trocar senha] → `/trocar-senha`; [Sua conta] → `/conta` antes de [Sair da conta] |
| `app\web\src\screens\Campanha.jsx` | `Membros` mestre/jogador; remover `Dialogo`; inline `role="group"` foco em [Cancelar] + `Esc`; [Transferir mestre] com checkbox `leave`; bloco «Sair da mesa» (mestre) / «Sair da campanha» (jogador); vazio novo; remove `ap-nota` de dev (`:101-103`); `aria-label` contextuais |
| `app\web\src\components\Shells.jsx` | `⚙` visível a todos |
| `app\web\src\screens\Conta.jsx` (**novo**) | CM-01 (+ aviso de sucesso de CM-02 uma vez) |
| `app\web\src\screens\DefinirSenha.jsx` (**novo**, se DM-03) | CM-02 |
| `app\web\index.html` | `title`/`description`/`canonical`/OG/Twitter literais (`03 §8` de M1 = literais de H1) |
| `app\web\public\og\mestral-rpg-1200x630.png` | asset novo (UI Designer) |

## 5 · Metas de copy (não inventar na implementação)

Literais em `02-analysis\03-copy-pt-br.md`. Pontos que mais importam:
- «Sua conta» (título) e «Excluir minha conta» (ação) — nunca «Minha conta» como título.
- Remover: «{nome} perde o acesso a esta mesa agora.» + «O personagem {X} fica na mesa…» + «As mensagens e rolagens que {nome} já mandou ficam no feed.» + «Para voltar, só com um convite novo.»
- Transferir: «{nome} passa a ser o mestre desta mesa e ganha as ações de mestre: convidar, remover e ajustes.» + «Você passa a ser jogador e continua na mesa. Seus personagens continuam seus.» + caixa «Sair da mesa depois de transferir».
- Mestre único: «Você é o único membro desta mesa. Enquanto for assim, não dá para sair: transfira o papel de mestre — precisa de outra pessoa na mesa — ou exclua a campanha.» + **[Abrir Ajustes]**.
- Sair da campanha (jogador): «Você continua com a sua conta — isto só sai desta mesa.»
- Erros: sempre com «Nada mudou.» em falha de escrita; «Essa pessoa já não está na mesa. A lista foi atualizada.» em `404` de remover/transferir; «Agora você é o mestre desta mesa…» em `409`.
- Proibidos (`03 §6`): `login`, `logout`, `token`, `API`, `userId`, `401/403/404/409/429/500`, `snake_case`, «deletar», «banir», «usuário», `.fly.dev`.

## 6 · Decisões abertas que mudam o delta

- **DM-02** (⚙ para o jogador) — se rejeitada, o caminho de «sair da campanha» muda (não implementar `router.js`/`Shells.jsx` como acima sem o dono decidir).
- **DM-03** (`set-password`) — se o U4 não adicionar, **não** criar `/conta/definir-senha` nem o botão [Definir senha] (MC-09); o resto segue.
- **DM-04** (og:image de marca) — já autorizado pelo card; emenda LA-08 no `ux\08`.
- **DM-05** (Sair em `/conta`) — se rejeitada, o bloco «Sair» de CM-01 não existe (e o card perde a ação).
- **DM-06** (o que fica) — a recomendação é o comportamento atual do servidor (personagens/mensagens ficam); alterar em (b)/(c) muda o texto das confirmações e adiciona regra de servidor.

## 7 · Critérios (para o `og` de aceite)

`MC-01…MC-56` em `02-analysis\06-criterios-aceite-mc.md` (33 P0 / 23 P1). Em `ux\08`: **AC-253…AC-308**.
