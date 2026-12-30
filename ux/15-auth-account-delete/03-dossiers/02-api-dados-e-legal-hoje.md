# Dossier · API, dados, retenção e textos legais — o que existe hoje (e o que um «excluir conta» encontraria)

- **Card:** E1 · **Data:** 2026-12-30
- **Fonte:** `docs\api\referencia.md`; `app\docs\fase-b\contrato-api.md`; `app\docs\fase-b\modelo-dados.md`; `app\server\src\housekeeping.js`; `app\web\src\screens\Legais.jsx`; `decisoes\ADR-0011`.
- **Uso:** base factual de `02-fluxos-e-consequencias.md` §0 e §4, `04` §4–§6 e dos avisos do U4.

## 1 · Rotas que existem e tocam a conta (6) — `referencia.md:24-35`

| Método | Rota | Auth | Comportamento | Evidência |
|---|---|---|---|---|
| GET | `/api/auth/status` | pública | → `{ setupRequired }` | `referencia.md:28` |
| POST | `/api/auth/setup` | pública + Origin | cria o 1º usuário | `referencia.md:29` |
| POST | `/api/auth/login` | pública + Origin, 5/min | abre sessão (cookie `mestral_sid`) | `referencia.md:30` |
| POST | `/api/auth/logout` | pública idempotente | revoga a sessão do cookie; `204` | `referencia.md:31` |
| GET | `/api/auth/me` | auth | `{user:{id,email,name}}` | `referencia.md:32` |
| POST | `/api/auth/change-password` | auth + Origin; 120/min | exige `currentPassword`; **revoga todas as sessões antigas** e emite cookie novo | `referencia.md:33`; `contrato-api.md:212`; `ADR-0011:21` |

**Não existe** (verificado em `referencia.md` e `contrato-api.md`, busca por «delete account», «excluir conta», «delete-account»): rota para **apagar a própria conta**; rota para **transferir o papel de GM**; rota para **sair de uma campanha** (`ADR-0012:37`); rota de **export da conta** (só da campanha, por GM).

## 2 · Rotas de campanha que a exclusão vai atravessar

| Método | Rota | Papel | Comportamento | Evidência |
|---|---|---|---|---|
| DELETE | `/api/campaigns/:campaignId` | GM | `204` — cascata transacional; arquivos de retrato apagados **após** o commit | `referencia.md:45`; `contrato-api.md:57` |
| DELETE | `/api/campaigns/:campaignId/members/:userId` | GM | `204` — **GM não remove a si mesmo** (`400`); **personagens do removido permanecem** | `referencia.md:46`; `contrato-api.md:58` |
| GET | `/api/campaigns` | auth | lista as campanhas do usuário com papel | `referencia.md:39-44` |
| GET | `/api/campaigns/:campaignId/export` | **GM** | `200` JSON `mestral-campaign` v2; `Content-Disposition: attachment`; `Cache-Control: no-store`; **sussurros fora**; `413 export_too_large` | `referencia.md:176`; `contrato-api.md:198`; `contrato-api.md:421` |
| POST | `/api/campaigns/import` | auth | importa v1/v2; dedupe | `contrato-api.md:199` |

O export é a **única** rota de «baixar dados» do app hoje; inclui `members` (e-mail + nome), `characters` (dono por e-mail), `events` (ator por e-mail) — `export.js` linhas citadas em `contrato-api.md:421`. Não há export para o jogador.

## 3 · O que um `DELETE FROM users` faria hoje (pegadinhas do esquema)

Base: `modelo-dados.md` §2.1–2.9 (linhas 45-134) e §4 (linhas 233).

| Tabela | Coluna | FK de hoje | O que aconteceria ao apagar o usuário | Precisa de decisão/rotina no U4 |
|---|---|---|---|---|
| `sessions` | `user_id` | `REFERENCES users ON DELETE CASCADE` (`:52`) | apaga — **ok** (desejado: todas as sessões) | nada |
| `memberships` | `user_id` | `CASCADE` (`:54`) | apaga — **ok** | transferir GM **antes** (mudar `role` do escolhido para `gm`) |
| `invites` | `created_by` | `… CASCADE` (`:55`) | apaga os convites criados — **ok** | — |
| `invites` | `used_by` | `REFERENCES users(id)` **sem ON DELETE** (`:55`) | **bloqueia** o DELETE (FK) | anular `used_by` ou apagar o convite |
| `characters` | `owner_user_id` | `… CASCADE` (`:56`) | apaga os personagens do usuário — **ok** (R2) | apagar arquivos de retrato após commit (padrão `characters.route.js`) |
| `uploads` | `created_by` | `… CASCADE` (`:57`) | apaga uploads criados pelo usuário — **ok** | arquivos no disco após commit |
| `events` | `actor_user_id` | `REFERENCES users(id)` **sem ON DELETE** (`:103`) | **bloqueia** o DELETE (FK) | **decidir por regra** (§0.1 de `02`): apagar (jogador) ou anular → «Conta excluída» (mestre que transfere) |
| `events` | `recipient_user_id` | `ON DELETE SET NULL` (`:103`) | anula — mas o sussurro deve **sair dos dois lados** | apagar as linhas de `visibility='whisper'` do usuário |
| `rolls` | `user_id` | `NOT NULL` (`:59`) | **bloqueia** se houver FK (ou fica órfão) | apagar no caso jogador; no caso mestre-transferência anular/decidir (mesma regra do evento) |
| `messages` (legado) | `user_id` | `NOT NULL` (`:60`) | idem | idem (tabela sem leitor ativo — pode sair junto) |
| `statblocks` | `owner_user_id` | `CASCADE` (`:70`) | apaga a biblioteca privada — **ok** | — |
| `statblock_shares` | `shared_by` | `CASCADE` (`:71`) | apaga shares — **ok** | — |
| `campaign_sessions` | `created_by` | `CASCADE` (`:72`) | apagaria as sessões criadas pelo usuário (no caso mestre-transferência, **não** deve) | preservar a mesa (R5) |
| `notes` | `created_by` | `CASCADE` (`:73`) | apagaria as notas do mestre (no caso mestre-transferência, **não** deve) | preservar a mesa (R5) e anular autoria |
| `combat_sessions` | `created_by` | `CASCADE` (`:81`) | apagaria o combate (na transferência, **não** deve) | preservar a mesa (R5) |
| `combatants` | `character_id` | `ON DELETE SET NULL` (`:98`) | **ok** no caso jogador (combatente fica sem ficha) | — |
| `password_resets` | `user_id` / `created_by` | `CASCADE` (`:117`) | apaga — **ok** (a tabela é só histórico desde o BF/S-01) | — |
| Tabelas do U1/U4 (Google, verificação de e-mail, sessões de OAuth) | — | a definir pelo U4 | — | apagar tokens/identidades junto (R1) |

**Conclusão factual:** hoje, apagar o usuário **não** funciona (FKs sem `ON DELETE` em `events.actor_user_id`, `invites.used_by`, `rolls.user_id`) e a cascata que existe **apagaria** exatamente o que a regra R5 manda **preservar** (`notes`, `campaign_sessions`, `combat_sessions`). O U4 precisa de uma rotina transacional própria, não de um `DELETE` cru. (A regra de produto está em `02` §0 / `08` DE-02; o como é do U4.)

## 4 · Retenção e housekeeping (o que a tela pode prometer)

| Dado | Retenção hoje | Evidência |
|---|---|---|
| Sessões revogadas/expiradas | apagadas após **7 dias** (`purgeSessions`, padrão) | `housekeeping.js:30-40`; `Legais.jsx:112` |
| Sussurros (`events.visibility='whisper'`) | **TTL 30 dias** (`pruneWhispers`, padrão) | `housekeeping.js:107-128`; `Compositor.jsx:77`; `help.js:15`; `Legais.jsx:112` |
| `events` (outros) | poda **opt-in** (`EVENT_RETENTION_DAYS=0`/`MAX_PER_CAMPAIGN=0` por padrão) | `housekeeping.js:7-10,47-48` |
| Cópias de segurança diárias | artefato privado no GitHub por **até 90 dias** | `Legais.jsx:102`; `runbook.md:85` (local: 7 diários + 4 semanais + 12 mensais) |
| Replicação (Litestream) | desligada por padrão; quando ligada, retenção no bucket | `runbook.md:117`; `Legais.jsx:102` |
| Memória local do aparelho | `localStorage` (`mestral.tema`, `mestral.ajuda.v1.<userId>`), cache do PWA e fila; limpos no «Sair» | `03:333`; `ADR-0011:14`; `ADR-0009:19` |

**Implicação para a copy:** a tela pode dizer com honestidade: cópias «expiram sozinhas em até 90 dias e não servem para trazer sua conta de volta»; sussurros «já expiravam em 30 dias»; «não guardamos seu nome nem seu e-mail depois de excluir» (os registros técnicos descritos na Política não têm nome/e-mail — `Legais.jsx:104` —, e a política de retenção de sessões/sussurros deixa de ter linha — elas são apagadas junto).

## 5 · Textos legais publicados (o que muda)

Arquivo: `app\web\src\screens\Legais.jsx` (páginas públicas `/privacidade`, `/termos`, `/documentos`, `/licenca` — `router.js:6,58-59`).

| Trecho | Texto de hoje | Evidência | O que esta UX exige do U4 |
|---|---|---|---|
| Contato | `CONTATO_PENDENTE = 'pendente de definição pelo responsável do Mestral — nenhum e-mail oficial foi publicado ainda'` | `Legais.jsx:16` | publicar o canal oficial (DE-05) ou manter o texto honesto |
| Subprocessadores | «**Resend** — apenas para e-mail de recuperação de senha, quando esse envio estiver ativo.» | `Legais.jsx:100` | incluir também o e-mail de exclusão |
| Cópias | «As cópias de segurança diárias ficam em artefato privado do repositório no GitHub por até 90 dias…» | `Legais.jsx:102` | manter; a tela de aviso repete |
| §6 Retenção e encerramento | «Os dados da conta e das campanhas ficam guardados enquanto a sua conta existir. Sessões expiradas ou revogadas são apagadas em cerca de 7 dias; sussurros são apagados do servidor após 30 dias. Apagar uma campanha apaga o conteúdo dela em cascata. **Para encerrar a conta e pedir a exclusão dos seus dados, use o canal de contato abaixo.**» | `Legais.jsx:112` | **reescrever**: exclusão pelo próprio app (`Sua conta → Excluir minha conta`), imediata; o que sai e o que fica (anonimizado); cópias 90 dias |
| §7 Seus direitos (LGPD) | «…Você pode corrigir nome e e-mail e trocar a senha dentro do app, e exportar o conteúdo das campanhas das quais é mestre pelo próprio app.» | `Legais.jsx:117` | acrescentar «e excluir a sua conta pelo próprio app» (e o que fica anonimizado) |
| §7 contato | «**Contato do responsável:** {pendente}. … nenhum e-mail foi inventado…» | `Legais.jsx:118` | depende de DE-05; o e-mail de exclusão aponta para a Política |
| Termos | «Para pedir o encerramento da conta e a exclusão dos dados, veja a Política de Privacidade.» | `Legais.jsx:159` | alinhar com o autoatendimento |

## 6 · O que o «Sair» já faz (para a tela final e a memória local)

- `POST /api/auth/logout` revoga a sessão do cookie; `204` mesmo sem sessão (`referencia.md:31`).
- O cliente, ao sair, limpa o que está guardado no aparelho e a fila; se há N itens na fila, avisa antes (`03:333`).
- O tema (`mestral.tema`) e os apontamentos (`mestral.ajuda.v1.<userId>`) são **do dispositivo** — `ADR-0009:19`; `ADR-0002:38`. Uma conta nova no mesmo aparelho não herda dados; o tema pode continuar (é do aparelho).

SOURCES (NAVEGAÇÃO — DOSSIER)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\01-fontes-lidas.md
 -> Linhas exatas de onde cada fato acima veio
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\03-dossiers\03-decisoes-e-criterios-vigentes.md
 -> ADRs e critérios que restringem as escolhas (sessão, tema, ajuda, join)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\15-auth-account-delete\02-analysis\02-fluxos-e-consequencias.md
 -> Como estes fatos viram regra de destino (§0) e fluxo (§1)
