# 01 · Fontes lidas (evidência `arquivo:linha`)

- **Card:** G1 · **Data:** 2026-12-30
- **Convenção:** `[V]` = lido neste repo nesta data, somente leitura. Linhas do arquivo original (`web\`) **não** foram lidas (proibido).

## 1 · Este repo (`C:\Users\jonna\Documents\mestral-rpg-ui-driven`)

| Arquivo | Linhas / trecho | O que confirma |
|---|---|---|
| `app\server\src\routes\invites.route.js` | `:17-21` (`createInviteSchema`: `expiresInHours` 1–168, `requestId`), `:23-27` (`acceptSchema`: email/name 2–80/password), `:53-99` (POST cria com `expiresInHours ?? 72`, token `randomBytes(32).toString('base64url')`, hash `sha256Hex`; retry devolve `token:null`), `:101-116` (GET lista: `{id, role, expiresAt, usedAt, revokedAt, createdAt}` — **sem e-mail, sem token**), `:118-135` (DELETE marca `revoked_at`, idempotente), `:137-145` (GET prévia `{campaignName, role, expiresAt}`; `404 invite_invalid`), `:147-197` (POST accept: cria usuário; `409 email_taken`; `404 invite_invalid` desfaz o usuário; `201 {user, campaignId}` + cookie) | estado atual do convite (link/token; sem e-mail; sem reenviar; sem confirmação de revogação) |
| `app\server\src\routes\join.route.js` | `:1-7` (comentário: não cria usuário/cookie/evento), `:11-21` (schema `{requestId?}`), `:42-98` (join autenticado; `alreadyMember:true` sem consumir; `404 invite_invalid`) | aceite com conta existente (ADR-0012) |
| `app\server\migrations\001-init.sql` | `:39-51` (`invites`: `id, campaign_id, created_by, role CHECK(player), token_hash UNIQUE, expires_at, used_at, used_by, revoked_at, created_at`) | **não há coluna `email`/`note`/`last_sent_at`** |
| `app\server\migrations\010-request-idempotency.sql` | `:32-33` (`invites.request_id` + índice único parcial) | idempotência do POST |
| `app\server\src\routes\` | 18 arquivos (75 rotas; `referencia.md:3`) — nenhum `mailer`/`email`; grep `resend|smtp|mail` só acha `Legais.jsx`/testes/build | **não existe envio de e-mail no servidor hoje** |
| `app\web\src\screens\Campanha.jsx` | `:26` (`convites` sub-aba → `/c/:id/campanha/convites`), `:32-37` (`statusConvite`: revogado > usado > expirado > válido), `:71, :77-78` (Membros: «Ir para Convites»), `:117-235` (`Convites`), `:142-151` (`gerar` → `POST` com `expiresInHours`/`requestId`), `:153-158` (`revogar` → `DELETE` + toast, sem confirmação), `:159-164` (`copiarLink` + fallback), `:166` (`link` montado de `window.location.origin + '/convite/' + token`), `:178-190` (cartão «Este link aparece uma só vez aqui — copie agora» + campo read-only + [Copiar link] + «Abrir convite como visitante»), `:192-203` (form «Gerar link de convite» + `details` «Mais opções» validade 1/24/72/168), `:204-231` (lista: esqueleto/offline/erro/vazio; linha «convite {id}», selo Válido/Usado/Revogado/Expirado, meta criado/expira/usado/revogado, [Revogar] só no válido; nota final «O token não é mostrado de novo…») | tela atual do GM; delta que o G1 propõe |
| `app\web\src\screens\Publicas.jsx` | `:216-218` (`mensagemConviteMestre` — «copiar mensagem para o mestre»), `:220-229` (`usarConvite`), `:231-318` (`Convite`: `:260-272` carregando/offline/erro, `:274-286` 404 «Este convite não vale mais…» + [Já tenho conta — entrar], `:294-302` prévia com Mesa/Sistema/Papel/Validade, `:304-309` aviso «Você já está na sua conta» + [Entrar nesta mesa] (chama `/join`), `:310-315` sem sessão [Aceitar convite] + [Já tenho conta — entrar] + nota), `:321-455` (`ConviteAceitar`: `:348-371` `accept`/`join`, `:375-380` carregando/offline/erro, `:382-392` 404, `:394-413` sessão, `:415-447` formulário 3 campos + `409 email_taken` + [Já tenho conta — entrar] + textarea «Mensagem pronta para o mestre»; `:443` botão «Aceitar convite e entrar»), `:450-455` (`Licenca`) | telas do jogador hoje (sem `emailMasked`, sem `inviterName`, sem variante «outro e-mail», sem «já membro» separado) |
| `app\web\src\router.js` | `:5-6` (`/convite/:token`, `/convite/:token/aceitar`), `:17` (`/c/:id/campanha/convites`), `:61-62` (parse `convite` / `convite-aceitar`, 2–3 segmentos), `:97` (`publicas`: `convite`, `convite-aceitar`, …) | rotas atuais; nenhuma rota nova necessária |
| `app\web\src\api.js` | `:66-85` (`guardarCache`/`lerCache`/`limparCacheLocal` por usuário; cache apagado no logout e no 401) | cache do aparelho e PII |
| `docs\api\referencia.md` | `:3` (75 rotas), `:13` (papéis; convite sempre `player`), `:18-19` (rate limit/CSRF), `:50-61` (§3 Convites — as 6 rotas, `expiresInHours` padrão 72, sem e-mail), `:35` (sem reset de senha) | base de API conferida do código |
| `app\docs\fase-b\contrato-api.md` | `:60-70` (§2.3 Convites), `:220-231` (§3.1 `/join`), `:364-365` (erros de UI/offline não enfileira), `:444` (`invite_invalid`), `:449` (`email_taken`), `:503` (accept continua recusando e-mail existente) | contrato vigente |
| `app\docs\fase-b\arquitetura.md` | `:28` (fora de escopo: e-mail/SMTP…), `:313` (sem e-mail/SMTP; reset por código do GM), `:329` | o e-mail **não** existe na Fase B |
| `docs\operacao\dominio.md` | `:12-15` (canônico `https://mestral-rpg.com.br`, `www`→301, alias `.fly.dev`), `:49` (e-mail MX/SPF/DKIM/DMARC **não** entrou; «Resend: resgate de senha etc.», cards próprios), `:66` (CSRF por Host/Origin), `:124` («E-mail (Resend: MX/SPF/DKIM/DMARC) virá em cards próprios») | domínio e dependência de e-mail |
| `decisoes\ADR-0012-aceite-convite-conta-existente.md` | `:11-14` (contexto), `:18-25` (decisão `/join`; prévia inalterada `{campaignName, role, expiresAt}`; cliente descobre sessão por `/api/auth/me`), `:26` (idempotência), `:35` (descartado «convidar só por e-mail (convite nominal)» — **antes** do pedido do dono), `:43` (segurança: 404 não vaza) | base do aceite logado e do 404 único |
| `decisoes\ADR-0011-sessao-auth.md` | citado (`ADR-0012:14, :23`) | CSRF do cookie/sessão |
| `ux\02-jornadas.md` | `:77-96` (J01: «Gerar link de convite», link aparece 1×, lista criado/expira/usado/Revogar), `:133-177` (J02: prévia, aceite, 409, `404 invite_invalid`, estados, becos), `:865` (aceite com conta existente) | jornadas a emendar pelo G3 |
| `ux\03-arquitetura-informacao.md` | `:18` (Mesa; painel secundário), `:83` (fora do shell: `/convite/:token`…), `:135-137` (diagrama `/convite/:token` → `/aceitar`), `:163` (AV-09), `:312` (Campanha → Convites: gerar link 1–168 h, padrão 72, link 1×, lista), `:322, :327` (rotas do auth/convite), `:380` (cartão «Próximo passo» passo 1 = Gerar link de convite), `:423-424` (visitante do convite), `:442` (diz que `invites` **não** é cacheado — diverge do código, ver `02` §3), `:457-458` (estados de `/convite*`), `:518-519` (Campanha Membros/Convites), `:542` (todo erro tem saída) | IA e estados vigentes |
| `ux\08-criterios-aceite.md` | `:40-48` (métodos), `:167` (AC-044), `:192-194` (AC-054…056), `:200` (substituição), `:253` (AC-137), `:391` (AC-099), `:424-435` (P-07/P-10/P-11/P-12), `:505` (P-47) | critérios vigentes de convite |
| `ux\13-auth-ux\` (U1) | `02\01:29-37` (AV-01…AV-10; AV-09), `02\01:76-86` (fluxo mínimo do convite; `409`), `02\01:141` (corte «Convite nominal por e-mail» — antes do pedido), `02\02:102-111` (F-08), `02\02:126-134` (matriz de estados incl. AV-09), `02\03:158-171` (copy AV-09/409/offline), `02\04:136-142` (ASCII aceite), `02\07:59-60` (AX-31/32), `02\07:77` (rastreio), `02\08:10` (D-02: Resend, remetente `nao-responda@mestral-rpg.com.br`), `02\08:9` (D-01 domínio) | login v2 e o que o convite herda |
| `ux\15-auth-account-delete\` (E1) | `01\01:34-63` (padrão de página, deltas), `01\02:16-30` (matriz de estados), `01\03:150-190` (copy + e-mail), `01\07:41-64` (ED-23…ED-36, ED-26 sem modal, ED-32 e-mail), `01\08:7-16` (DE) | padrões seguidos: página, sem modal, e-mail, decisões |
| `ux\16-auth-account-delete-ui\` (E2) | citado pelo handoff E3 (`t_946dcb20`) | componentes C33–C41 do DS (diálogo só fora do fluxo) |

## 2 · Proibido / não lido

- `C:\Users\jonna\Documents\mestral-rpg-app\` — **inclusive `web\` do original** (proibido); só foram lidas as referências que o próprio repo já traz (`referencia.md`, `ADR-0012`, `ux\13`, `ux\15`).

## 3 · Como as citações entram nas camadas

- `01` §1–8 usa `[V]` de: `Campanha.jsx`, `Publicas.jsx`, `invites.route.js`, `join.route.js`, `001-init.sql`, `router.js`, `referencia.md`, `contrato-api.md`, `ADR-0012`, `ux\03`, `ux\13`, `ux\08`.
- `02` §4–6 usa `[V]` de: `invites.route.js`, `join.route.js`, `referencia.md:18`, `contrato-api.md:364-365`, `dominio.md:12-15`, `ADR-0012:18-25`, `ux\13\02\08:10`.
- `05` §5 usa `[V]` de: `Campanha.jsx:154-158, 178-190, 217-228`; `Publicas.jsx:297-302, 304-309, 280-281`.

## 4 · Verificação feita na escrita

- `git status` no início: só `.tmp-p3-pyramid/` untracked (pré-existente).
- Nada fora de `ux\17-invite-email\` foi escrito. `ux\04…08`, `decisoes\`, `app\`, `docs\` intocados.

SOURCES (NAVEGAÇÃO — DOSSIÊ)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\02-api-esquema-e-limites-hoje.md
 -> Tabela limpa de rotas/esquema/limites do convite hoje
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\03-dossiers\03-decisoes-e-criterios-vigentes.md
 -> Citações de ADR, U1, E1 e `ux\08` usadas para justificar/emendar
C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\17-invite-email\02-analysis\01-onde-vive-e-mapa-telas.md
 -> Onde cada fonte vira decisão
