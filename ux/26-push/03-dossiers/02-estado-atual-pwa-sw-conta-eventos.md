# 02 · Estado atual — PWA/SW, `/conta`, WS, eventos e o que NÃO existe

- **Card:** PU1 · **Data:** 2026-12-31 · **Método:** leitura do código deste repo; cada linha cita `arquivo:linha`.

## 1 · O que já existe (e serve ao push)

### 1.1 PWA instalável e service worker
- Manifest `app\web\public\manifest.webmanifest`: `name: "Mestral RPG"`, `short_name: "Mestral"`, `display: "standalone"`, `start_url: "/"`, `scope: "/"`, `theme_color: "#12100d"`, ícones `icon-192.png`, `icon-512.png`, `maskable-512.png`. **Não há** campo de notificações nem ícone de badge.
- Registro do SW: `app\web\src\pwa.js:171-204` (`registrarPWA`), com `navigator.serviceWorker.register('/sw.js', { scope: '/' })` em `:152`, **somente** em produção (`:183`).
- `emModoApp()` (`pwa.js:40-52`) já responde «estou no PWA instalado?» — é a peça que decide o estado «iOS sem PWA instalada».
- `plataformaInstalacao(ua)` (`pwa.js:54-58`) e `instrucoesInstalacao(ua)` (`pwa.js:61-68`) já têm o texto de instalar por plataforma — o estado «iOS» do push reusa esse texto, sem inventar outro.
- SW (`app\web\sw\sw-template.js:1-185`): `install` (:50-58, precache com `cache: 'reload'`, sem `skipWaiting`), `message` (:60-86), `activate` (:88-94, limpa caches e `clients.claim()`), `fetch` (:164-185). **Não existe** handler `push` nem `notificationclick`; **não existe** `pushManager` em nenhum arquivo do `app\web` (busca por `push`/`notif` só acha `tipoNotificacaoGoogle` do GIS, `auth\gsi.js:61-63`).

### 1.2 `/conta` (CM-01, de M1)
- `app\web\src\screens\Conta.jsx:72-148`: `AuthShell largo`, `kicker="Sua conta"`, `antes=<BackLink to="/campanhas">`; blocos:
  - `conta-id` (avatar + nome) :75-78
  - `conta-sec` «Seu e-mail» :80-84
  - `conta-sec` «Como você entra» :86-89
  - `conta-sec` «Senha» :91-109
  - `conta-sec` «Sair» :111-134 (com confirmação inline quando há fila, `role="group"`, `autoFocus` em [Cancelar] :119-127)
  - `conta-perigo` «Excluir minha conta» :136-141
  - rodapé legal :143
- **Não há** bloco de notificações, nem botão de permissão, nem qualquer referência a `Notification`.

### 1.3 O que já avisa quem está dentro do app
- `Shells.jsx:92-101` (`badgesAbas`): com `camp.combate` ativo, badge da aba Combate = `R{round}`; se o combatente atual (`currentCombatantId`) tem `characterId` cujo personagem (`camp.personagens`) tem `ownerUserId === camp.uid` → badge **«Sua vez»**. O `aria-label` da aba incorpora o badge (`Shells.jsx:117, 139`).
- `ws.js:47-68`: frames `subscribed`/`event`/`presence`/`error`; close `4401` → sessão expirada, `4403` proibido, `4408` limite.
- `CampaignContext.jsx:152-156`: `combat`/`hp`/`death_save` atualizam estado; `:119` dedupe por `requestId`.
- `Shells.jsx:151` (`Banners`): já existe a família de faixas inline da campanha (offline, WS, limite, reconectado, nova versão) — onde a faixa NP-05 se encaixa.

### 1.4 Eventos e dados que os 3 tipos do push usam
| Fato | Onde |
|---|---|
| `events` grava `type`, `visibility`, `actor_user_id`, `payload_json`, `created_at` (+ colunas derivadas `recipient_user_id`, `request_id`) | `app\server\src\events.js:51-81` |
| 9 tipos de evento | `app\docs\fase-b\contrato-api.md:436-438` |
| `session` criado/alterado/excluído → `payload: { sessionId, action, title, date }`; `date` = `YYYY-MM-DD` | `sessions.route.js:15, 93-104, 134-145, 173-184` |
| Ações de `combat` (incl. `turn_advanced`, `turn_skipped`, `created`, `turn_retreated`) | `contrato-api.md:436-438`; `combat.route.js:230…978` (`turn_skipped` em `:917`; `turn_advanced`/`turn_retreated` em `:851`) |
| `currentCombatantId` usado pelo badge para «Sua vez» | `Shells.jsx:95-100` |
| Convite: `token_hash` (não recuperável), `expires_at` (padrão 7 dias), `created_by`, `used_by`, `acceptedByName` | `invites.route.js:63-99, 152-155, 254-271`; `ADR-0020` |
| Presença por campanha (quem está online) | `ws.js:208-221` (`presenceSnapshot`), `:548+` (`publish`) |
| `dataBR(s.date)` → DD/MM/AAAA na tela | `Caderno.jsx:370, 484` |
| Ajuda → «Este dispositivo» (tema + instalar app) | `Ajuda.jsx:61-89` |

### 1.5 Privacidade / LGPD hoje
- `Legais.jsx:15` `VIGENCIA = '30 de dezembro de 2026'`; `:16` `CONTATO_PENDENTE`.
- §1 «Quais dados guardamos» (:73-82): Conta, Conteúdo das campanhas, **Preferências locais** (:78-79: tema, splash, cópia offline — «não são enviados ao servidor»), Segurança e operação (:80-81).
- §2 «Para que usamos» (:85-87): autenticação, entrega do feed, convites, backup, abuso.
- §4 «Onde ficam» (:95-103): Fly.io; subprocessadores **Fly.io, Google, Resend**.
- §7 «Seus direitos (LGPD)» (:117-120): direitos + autoatendimento (corrigir nome/e-mail, trocar senha, excluir conta, exportar) + contato pendente.
- **Não há** qualquer menção a notificações push, serviço de push do navegador ou assinatura.

## 2 · O que NÃO existe (o delta que PU4/PU5 precisam criar)

| Peça | Estado hoje |
|---|---|
| Rotas `/api/push/*` | não existem (nenhum arquivo de rota; `grep -ri push app/server/src` vazio) |
| Tabelas `push_subscriptions`, `notification_prefs` | não existem em `app\server\migrations\` (última = ver PU4/RL1 para o próximo número livre) |
| Env `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | não existem |
| Handler `push` / `notificationclick` no SW | não existem (`sw-template.js:1-185`) |
| `pushManager.subscribe` no cliente | não existe |
| Bloco «Notificações» em `/conta` | não existe (`Conta.jsx:72-148`) |
| Banner contextual (PM-1…PM-3) | não existe |
| Faixa «parou de receber avisos» (NP-05) | não existe |
| Texto de notificações na Política | não existe (`Legais.jsx:64-128`) |
| Ícone de badge monocromático | não existe (`app\web\public\icons\`: apple-touch-icon, icon-192, icon-512, maskable-512) |
| Ponto de chamada do envio a partir dos eventos | não existe (o `appendEvent` não tem hook de push; `publish` só entrega a quem está conectado) |

## 3 · Consequências diretas para o desenho

1. **Nada de `push` no SW atual:** o PU5 acrescenta **dois** listeners (`push` e `notificationclick`) sem tocar no ciclo de precache/update (`install`/`activate`/`message`/`fetch`), que é intencional (`pwa.js:1-16`, `ux\12:86-88`).
2. **O `publish` só alcança quem está online** (`ws.js:548+`); o push é o outro canal — e a presença (`ws.js:208-221`) é exatamente o sinal para **não** notificar quem já está na mesa.
3. **O token de convite não é recuperável** (`invites.route.js:255-263`, `ADR-0020`) → o push de «convite recebido» não poderia abrir o convite; a entrega desse caso continua sendo o e-mail (DP-05).
4. **A data da sessão é `YYYY-MM-DD`** e a tela mostra `dataBR` (DD/MM/AAAA) → o corpo da notificação usa DD/MM/AAAA para bater com a tela.
5. **«Sua vez» já tem regra de cálculo no cliente** (`Shells.jsx:95-100`) — o servidor precisa da mesma: combatente atual → `characterId` → `owner_user_id`.
6. **`/conta` é uma tela sem rota nova e sem 6ª aba** (`ux\21`) — o bloco entra como mais um `conta-sec`.
