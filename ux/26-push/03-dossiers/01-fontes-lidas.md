# 01 · Fontes lidas (evidência `arquivo:linha`)

- **Card:** PU1 · **Data:** 2026-12-31 · **Método:** leitura direta dos arquivos deste repo (somente leitura). Nada do `web\` do original foi aberto.
- **Legenda:** `[V]` = lido no repo; a linha da tabela é a fonte do fato citado nas camadas L1/L2.

## 1 · Produto, escopo e proposta

| O que foi lido | Onde | O que provou |
|---|---|---|
| Proposta «Push notifications (Web Push)» | `README.md:244` | «exige VAPID/serviço de push e consentimento; sem isso o feed/WS + badge já avisam quem está no app» — a frase do card e o que hoje existe |
| Push fora do escopo da Fase B | `app\docs\fase-b\arquitetura.md:29` e `:316` | «Fora de escopo: … push …»; a arquitetura prevê, não implementa |
| PWA no app | `app\docs\fase-b\arquitetura.md:174` | SW escrito à mão: precache, sem `skipWaiting`, cache de leitura escopado por usuário |
| Eventos ao vivo (9 tipos) | `app\docs\fase-b\contrato-api.md:436-438` | §5.7 «Tipos de evento ao vivo (9)»: `message` · `whisper` · `roll` · `note` · `session` · `combat` · `handout` · `hp` · **`death_save`**; ações `combat`: `created`, `combatant_added`, `combatant_updated`, `combatant_removed`, `condition_added`, `condition_removed`, `turn_advanced`, `turn_retreated`, `ended` (+ `turn_skipped` §3.5) |
| WS | `app\docs\fase-b\contrato-api.md:375-432` | frames, retomada por sequência, presença, regras de audiência |

## 2 · PWA e service worker atuais

| O que foi lido | Onde | O que provou |
|---|---|---|
| SW completo (185 linhas) | `app\web\sw\sw-template.js:1-185` | **não existe** `addEventListener('push')` nem `notificationclick`; handlers: `install` (:50-58), `message` (:60-86: `SKIP_WAITING`, `SET_SCOPE`, `CLEAR_CACHES`), `activate` (:88-94), `fetch` (:164-185) |
| Precache e shell | `app\web\sw\sw-template.js:15-20, 50-58, 130-162` | precache do shell; navegação network-first; fallback `/index.html` |
| Registro do SW | `app\web\src\pwa.js:151-169, 171-204` | registra `/sw.js` só em `import.meta.env.PROD` (:183); update a cada 30 min e ao voltar à aba |
| Detecção de modo app | `app\web\src\pwa.js:40-52` | `emModoApp()`: `display-mode: standalone` / `window-controls-overlay` / `minimal-ui` / `navigator.standalone` |
| Plataforma e instruções de instalação | `app\web\src\pwa.js:54-68` | `plataformaInstalacao` (ios/android/desktop); `instrucoesInstalacao`: «No iPhone/iPad (Safari): toque em Compartilhar → «Adicionar à Tela de Início».» |
| Comunicação com o SW | `app\web\src\pwa.js:128-149` | `informarEscopo(userId)` → `SET_SCOPE`; `limparCachesSW()` → `CLEAR_CACHES` |
| Build do SW | `app\web\scripts\pwa-build.mjs` | injeta `__VERSION__`/`__PRECACHE__` e grava `app\web\dist\sw.js` |
| Manifest | `app\web\public\manifest.webmanifest` (34 linhas) | `display: standalone`, `start_url: /`, `scope: /`, ícones `icon-192`, `icon-512`, `maskable-512` |
| Ícones públicos | `app\web\public\icons\` | `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-512.png` — **não existe** ícone de badge monocromático |
| Splash / PWA | `ux\12-splashscreen.md:38, 86-88` | ícone PWA = `#i-dado`; nota do ciclo de atualização do PWA (card PU) não altera o splash |
| SW serve `/sw.js` com no-cache (convenção) | `app\web\sw\sw-template.js:1-13` e `pwa.js:1-16` (comentários) | o ciclo de update é intencional e não pode ser quebrado pelo handler `push` |

## 3 · `/conta`, Ajuda, Legal e a casa da conta

| O que foi lido | Onde | O que provou |
|---|---|---|
| CM-01 `/conta` (699 linhas) | `app\web\src\screens\Conta.jsx:72-148` | ordem atual: identidade (:75-78) → «Seu e-mail» (:80-84) → «Como você entra» (:86-89) → «Senha» (:91-109) → «Sair» (:111-134) → «Excluir minha conta» (:136-141) → rodapé legal (:143). **Não há** bloco de notificações |
| Padrão de confirmação inline | `Conta.jsx:119-127` | `role="group"`, `autoFocus` em [Cancelar], `.ms-confirmar` — reusado como referência de padrão (não há aqui ação destrutiva que exija confirmação) |
| Lista de rotas de conta | `app\web\src\router.js:74` (`/trocar-senha`), `:76` (`/conta`), `:88-90` (`/conta/definir-senha`, `/conta/excluir`, `/conta/excluida`) | `/conta`, `/trocar-senha`, `/conta/definir-senha`, `/conta/excluir`, `/conta/excluida`; nenhuma rota de notificações |
| Rotas de campanha | `app\web\src\router.js:24, 28` | `/c/:id/campanha`, `/campanha/convites`, `/campanha/ajustes`; `ABAS` inclui `campanha` e `ajuda` |
| Sub-aba Sessões | `app\web\src\App.jsx:82-83` | `caderno` + `sub === 'sessoes'` → `/c/:id/caderno/sessoes` |
| Títulos e casos | `app\web\src\App.jsx:202-234` | `conta: <Conta />` (:211); sufixo global `' · Mestral RPG'` (ver `ux\21` §handoff item 10) |
| Ajuda → Este dispositivo | `app\web\src\screens\Ajuda.jsx:61-89` | tema (do dispositivo), e o bloco «Instalar o app» com `instrucoesInstalacao()` e `instalarApp()` |
| Ajuda → Conta | `app\web\src\screens\Ajuda.jsx:127-137` | [Sua conta], [Trocar senha], [Sair da conta] — nenhum item de notificações (**nota:** bloco em `:126-136` no commit revisado `80f4ae2`; `fa56fa9` deslocou +1) |
| Política de Privacidade | `app\web\src\screens\Legais.jsx:64-128` | §1 «Quais dados guardamos» (:73-82: Conta, Conteúdo, **Preferências locais** :78-79, Segurança); §2 «Para que usamos» (:85-87); §3 «Quem vê» (:90-92); §4 «Onde ficam» + subprocessadores (:95-103: **Fly.io, Google, Resend**); §5 Cookies (:106-108); §6 Retenção (:111-113); §7 Direitos LGPD (:117-120); §8 Alterações (:123-125) |
| Vigência legal | `app\web\src\screens\Legais.jsx:15` | `VIGENCIA = '30 de dezembro de 2026'` (única para Privacidade e Termos) |
| Contato do responsável | `app\web\src\screens\Legais.jsx:16` | `CONTATO_PENDENTE` — nenhum e-mail oficial publicado |
| Termos | `app\web\src\screens\Legais.jsx:130-169` | §2 uso aceitável, §5 «como está», §6 encerramento |

## 4 · Badge in-app, WS e eventos (o que o push complementa)

| O que foi lido | Onde | O que provou |
|---|---|---|
| `badgesAbas` | `app\web\src\components\Shells.jsx:92-101` | com combate ativo: `R{round}` na aba Combate; se o combatente atual tem `characterId` cujo personagem é do usuário → badge **«Sua vez»** |
| Uso do badge | `Shells.jsx:103-129, 131-152` | `aria-label` da aba inclui o badge («Combate — Sua vez») |
| `Banners` | `Shells.jsx:151` | banners existentes da campanha (offline, WS, limite, reconectado) — o banner de push segue a mesma família visual (PU2) |
| WS cliente | `app\web\src\ws.js:47-68` | `subscribed` → online; `event`; `presence`; `error`; close `4401` → sessão expirada; `4403`; `4408` |
| Contexto da campanha | `app\web\src\context\CampaignContext.jsx:119, 152-156` | dedupe por `requestId`; `combat`/`hp`/`death_save` disparam atualização de estado |
| `appendEvent` | `app\server\src\events.js:51-81` | grava `events` com `type`, `visibility`, `payload_json`, `actor_user_id`, `recipient_user_id`, `request_id` |
| Leitura por audiência | `app\server\src\events.js:105-114, 128-193` | sussurro só ator/destinatário; `listEvents` com filtros de papel/sussurro — regra que o push **não** pode furar |
| Evento `session` | `app\server\src\routes\sessions.route.js:93-104, 134-145, 173-184` | `payload: { sessionId, action: 'created'\|'updated'\|'deleted', title, date }`; `date` é `YYYY-MM-DD` (`DATE_RE`, :15) |
| Evento `combat` | `app\server\src\routes\combat.route.js:230, 323, 341, 427, 515, 574, 619, 700, 773, 844, 910, 971` (blocos `appendEvent`) | ações de combate (`action`: `created` `:237`, `turn_advanced`/`turn_retreated` `:851`, `turn_skipped` `:917`, `ended` `:978`); lista em `contrato-api.md:436-438` |
| Convite | `app\server\src\routes\invites.route.js:254-271` | `INSERT INTO invites (…, token_hash, …)` — o token em claro **não** é recuperável |
| Aceite de convite | `app\server\src\routes\invites.route.js:462` | `POST /api/invites/:token/accept`; `join.route.js` (ADR-0012) para conta existente |
| Presença no servidor | `app\server\src\ws.js:208-221, 548+` | `presenceSnapshot(campaignId)` devolve `[{ userId, role }]` dos online; `publish` revalida acesso por socket |
| E-mail de convite | `app\server\src\mail-templates.js:182, 202` | link `${base}/convite/${token}`; «o convite expira sozinho» (7 dias por padrão: `invites.route.js:152`) |
| Data na tela | `app\web\src\screens\Caderno.jsx:370, 439` | `dataBR(s.date)` exibe DD/MM/AAAA; o formulário pede `AAAA-MM-DD` |

## 5 · Decisões e pirâmides anteriores (convenções herdadas)

| O que foi lido | Onde | O que provou |
|---|---|---|
| ADR-0009 (tema claro) | `decisoes\ADR-0009-tema-claro.md` | tema é preferência **do dispositivo**, nunca do servidor; 2 temas obrigatórios; AA 4,5:1/3:1; ≥44; nada hover-only; offline sem CDN |
| ADR-0011 (sessão) | `decisoes\ADR-0011-sessao-auth.md` | cookie opaco `mestral_sid`, TTL 30 dias, `Origin` em escrita, WS 4401/4403; «nenhum dado novo no servidor» era a regra de então — o push é exceção autorizada pelo dono (card PU1) |
| ADR-0019 (exclusão) | `decisoes\ADR-0019-exclusao-conta.md` | exclusão imediata; FKs com `ON DELETE CASCADE`; o que apaga/anonimiza/fica |
| ADR-0020 (convite) | `decisoes\ADR-0020-convite-por-email.md` | «o token só existe em hash no banco (`invites.token_hash = sha256(token)`), então um reenvio não consegue reenviar o mesmo link»; padrão 7 dias; Resend (ADR-0017) |
| M1 (`ux\21`) | `ux\21-conta-membros\00-index.md`, `01-summary\resumo-ux.md`, `02-analysis\03-copy-pt-br.md`, `08-handoff-ui-u5-u6.md` | ordem e copy de CM-01; tom de mesa; convenção de pirâmide, IDs, handoff e «O que ainda não existe» |
| IB1/IB2 (`ux\24`, `ux\25`) | `ux\24-barra-topo-icones\00-index.md`; `ux\25-barra-topo-icones-ui\00-index.md` | convenção de `00-index`, `01-summary`, `02-analysis\NN-…`, `03-dossiers\NN-…`; handoff curto por papel; catálogo de componentes: o DS tem **C1–C70** (69, sem o C53 — `ux\05-design-system\README.md:27,92`) e os últimos usados foram **C66–C70** (`ux\25\00-index.md:11`) — o PU2 começa em **C71** (REV24-12) |

## 6 · O que NÃO foi lido (proibido) e o que NÃO foi verificado

- **Proibido e não lido:** `web\` do original (`C:\Users\jonna\Documents\mestral-rpg-app\`), designs anteriores, `docs\plano\`, `docs\investigacao\`.
- **Não verificado:** Web Push real em aparelho físico (iOS 16.4+/Android/desktop), entrega por FCM/Mozilla/Apple, `beforeinstallprompt`, leitor de tela real, tempos reais de 404/410, e a presença real por aparelho (o `presenceSnapshot` é por campanha, não por campanha×aparelho).
