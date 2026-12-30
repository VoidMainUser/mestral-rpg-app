# Q1 · Correções de backend do beta — achados Bloqueador/Atrito de servidor/WS

- **Card:** t_1e1a509f (Q1) · **Data:** 2026-12-30 · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`, HEAD anterior `46330d3`)
- **Escopo:** `app/server/` + este relatório. O `app/web/` e o `app/e2e/` ficam para o Q2 (t_7d7b5f21). Original (`mestral-rpg-app`) só leitura; nenhum arquivo do `web\` original tocado.
- **Entrada:** `evidencia/beta/00-index.md`, `relatorio-beta.md`, `jornadas/j1..j5.md` (4 Bloqueador · 13 Atrito · 7 Polimento).

## Resultado dos testes (execução real)

| Suíte | Antes | Depois | Observação |
|---|---|---|---|
| `app/server` (`npm test` = `vitest run`) | 18 arquivos · **105 passed · 0 failed** | 20 arquivos · **111 passed · 0 failed** | +2 arquivos novos (`ws-limits.test.js`, `beta-q1.test.js`), +4 testes neles, 1 teste de WS atualizado (S-06 → Q1/BETA-J1-03), total +6 casos |
| `app/e2e` (`npm run e2e`, 2 projetos × 35 testes) | — | **70 passed · 0 failed** (3,4 min) | rodado só para verificar ausência de regressão do contrato (WS close/limite e config) |

## BETA-J1-03 — diagnóstico e correção (Bloqueador, servidor/WS)

**O que o beta viu:** com `wsClients` 9–14, o WS do mestre fechava `4408 too_many_connections`; o cliente interpretava qualquer não-`subscribed` como reconexão e a UI ficava em «Sem conexão» permanente (Convites/escritas indisponíveis com HTTP 200).

**Causa (servidor):**
1. `app/server/src/ws.js:17-18` — `DEFAULT_MAX_SOCKETS_PER_USER = 5` (e `50`/IP), não sobrescrevível por config: `app/server/src/ws.js:68` não aceitava `config` (o `app.js:16-20` já passava `config`, ignorado).
2. `app/server/src/ws.js:400-404` — contava sockets por usuário/IP em `clients` (incluindo sockets já em fechamento, `readyState !== 1`), e `app/server/src/ws.js:415` fechava com 4408 **sem qualquer aviso estruturado** (só o close).
3. `app/server/src/ws.js:397` — `request.socket.remoteAddress`: no Fly o peer do socket é o **proxy do edge** (o mesmo problema que o BE-01 corrigiu no HTTP com `trustFlyProxy`). O teto de 50/IP era, na prática, um teto **global** de 50 sockets por instância — falha latente de servidor para mesas concorrentes (achado novo **Q1-01**).
4. `app/server/src/config.js:67` — não existia configuração de teto WS por env.

**Componente de artefato do harness (com evidência):** as 5 jornadas rodaram em paralelo **na mesma conta** (`beta-mestre@mestral.local`) e no mesmo IP; `wsClients` 9–14 (health do J1/J2/J3) contra teto de **5 sockets por usuário** → o 6º+ socket da mesma conta era rejeitado por desenho do S-06/BF, mesmo sem o limite por IP (50) ter sido atingido. Ou seja, o gatilho em produção foi amplificado pelo harness (6 contextos paralelos na mesma conta), **mas o teto 5/usuário é baixo para uso real** (2 abas + celular + tablet + PWA/reloads) e não havia aviso de limite para o cliente — os sintomas de «Sem conexão« de J2-02/J4-03/J5-01 também se explicam pela reconexão rejeitada em 4408 enquanto sockets antigos seguravam vaga.

**Correção (`app/server/src/ws.js`, `app/server/src/config.js`):**
- Defaults: **12 sockets/usuário** e **50/IP**, configuráveis por env `WS_MAX_SOCKETS_PER_USER` / `WS_MAX_SOCKETS_PER_IP` (`config.js:69-72`); o hub passa a ler `config.wsMaxSocketsPerUser` / `config.wsMaxSocketsPerIp` (`ws.js:118-126`) e `wsOptions` continua tendo precedência (testes).
- Contagem só de sockets **abertos** (`readyState === 1`) (`ws.js:448`); socket em fechamento não segura vaga.
- IP do handshake pelo **último X-Forwarded-For** (o que o proxy do Fly acrescenta; mesma regra do `trustFlyProxy` de `app.js:82-89`), com fallback para `socket.remoteAddress` (`ws.js:76-89`) — resolve o **Q1-01** (teto por IP global atrás do proxy) e mantém o limite por IP real.
- Rejeição com aviso: `rejectHandshake` anexa listener de `error`, envia **um frame** `{"type":"error","code":"too_many_connections","scope":"user"|"ip","limit":N,"retryable":true}` e só então fecha `4408 too_many_connections` (`ws.js:389-410`, `:452-479`). 4401/4403 usam o mesmo helper (sem frame).
- Contrato efetivo desta mudança (arquivos de doc **não** tocados por escopo deste card; Q3/owner deve atualizar): `app/docs/fase-b/contrato-api.md:458` e `app/docs/fase-b/arquitetura.md:294` ainda dizem «5 sockets/usuário»; o novo valor é 12 (env) e há o frame de aviso antes do close.

**Testes que comprovam:**
- `app/server/test/ws.test.js` → «Q1/BETA-J1-03: teto de sockets por usuario no handshake (12 abertos; 13o fecha 4408 com aviso; libera ao fechar)» — 12 sockets da mesma conta abrem (cobre 6 jornadas paralelas + uso multiaba/dispositivo), o 13º recebe o frame `scope:'user', limit:12, retryable:true` e fecha 4408; fechar libera vaga.
- `app/server/test/ws-limits.test.js` (novo, env `WS_MAX_SOCKETS_PER_USER=2`, `WS_MAX_SOCKETS_PER_IP=2`) — (a) escopo `user` isolado por IPs distintos; (b) escopo `ip` usando o último XFF (valor à esquerda forjado não conta) e outro IP real continua entrando.

## Classificação por dono (24 achados de produto + fora de contagem)

Status: **corrigido** (backend), **justificado** (não é defeito de servidor / por desenho), **→ Q2** (interface/PWA). 3 dos «→ Q2» têm a raiz de servidor mitigada neste card (BETA-J2-02, BETA-J4-03, BETA-J5-01).

| ID | Classe | Dono | Causa (arquivo:linha) | Correção | Teste que cobre | Status |
|---|---|---|---|---|---|---|
| BETA-J1-03 | Bloqueador | backend/WS | `ws.js:17-18` (5/user), `:397` (IP do proxy), `:400-404` (conta não-abertos), `:415` (close mudo); `config.js:67` (sem env) | teto 12/user + 50/IP via env, XFF direito (Q1-01), só sockets OPEN, frame `error` antes do 4408 | `ws.test.js` (Q1/BETA-J1-03), `ws-limits.test.js` | **corrigido** |
| BETA-J2-02 | Atrito | backend + UI | `ws.js:17-18,:400-415` (reconexão rejeitada em 4408) + estado de conexão do cliente | servidor: teto/aviso acima; cliente: estado de conexão e botão retomar | `ws.test.js`, `ws-limits.test.js` (servidor) | → Q2 (raiz de servidor corrigida) |
| BETA-J2-03 | Atrito | servidor (investigado) | nenhuma rota revoga sessão sem logout (`auth.js:161-166`, `auth.route.js:74-79`); cookie 30 d `HttpOnly; SameSite=Lax; Secure` (`auth.js:197-204`); housekeeping só expurga revogada/expirada >7 d (`housekeeping.js:30-44`); login não revoga (`auth.route.js:53-67`) | nenhuma mudança de código; sessão é estável no servidor | `beta-q1.test.js` (login duplo mantém as duas sessões, housekeeping não purga ativa, logout revoga só o próprio token) | **justificado** (provável artefato do harness/contexto do navegador; causa não isolável sem logs de produção) |
| BETA-J1-04 | Atrito | frontend | `app/web` tela Convites em modo offline | — | — | → Q2 |
| BETA-J1-06 | Atrito | catálogo/SRD | snapshot SRD 5.2.1 tem exatamente 4 antecedentes (`catalog-data.js:113`: `backgrounds: 4`; Acolyte/Criminal/Sage/Soldier) | nenhuma; catálogo íntegro (a UI pode explicitar «recorte SRD 5.2.1») | `beta-q1.test.js` (busca `backgrounds` = 4) | **justificado** (não é bug) |
| J3-01 | Atrito | frontend | segmented exclusivo na ficha; servidor recebe V/D pela expressão (`rolls.route.js:12-22`; contrato §4.4, ADR-0014) | — | — | → Q2 |
| J3-02 | Atrito | frontend | botão de teste aparece para morta; servidor já rejeita morto com `409 not_dying` (`death.js:141-143,169`; `combat-death.test.js:404-407`) | — | `beta-q1.test.js` (morto → 409), `combat-death.test.js` | → Q2 |
| J3-04 | Atrito | frontend (decisão de UX) | cura > 0 volta consciente por contrato (`contrato-api.md:251`; `hp.js`/`combat-death.test.js:266-271`) | — (confirmação é UI; não alterei contrato para não acoplar Q2) | `beta-q1.test.js` (cura em morta → `conscious`), `combat-death.test.js` | → Q2 |
| BETA-J4-01 | Atrito | frontend | servidor envia CA/PV/atributos completos (`statblock-schema.js:239-278`; `statblocks.js:35-43` DTO `{statblock:{id,name,statblock:{…}}}`); `Biblioteca.jsx` NpcDetalhe/NpcEditor leem `dados.statblock` como documento plano | — | `beta-q1.test.js` (from-catalog + GET preservam `ac:15, hp:10, abilities`) | → Q2 |
| BETA-J4-03 | Atrito | backend + UI | mesma família de BETA-J2-02 (4408 do harness/reconexão) | servidor: teto/aviso (acima); cliente: estado | `ws.test.js`, `ws-limits.test.js` | → Q2 (raiz de servidor corrigida) |
| BETA-J4-04 | Atrito | produto (por desenho) | import sempre cria campanha nova (`transfer.route.js`; contrato §2.15; testado no J4) | — | — | **justificado** (não é bug) |
| BETA-J5-01 | Bloqueador | backend + UI | 4408 (reconexão sem aviso) + estado de conexão/bloqueio do cliente; `AuthContext.jsx` trata erro de rede no boot como `setupRequired:true` | servidor: teto/aviso; cliente: estado de conexão, frame de erro, não bloquear escrita com HTTP ok | `ws.test.js`, `ws-limits.test.js` | → Q2 (raiz de servidor corrigida) |
| BETA-J5-02 | Bloqueador | frontend/PWA | boot offline a frio (SW/shell) + `AuthContext.jsx` `iniciar()` catch → `setupRequired: true` em erro de rede | — | — | → Q2 |
| J3-03 | Bloqueador (360) | frontend | botão «Rolar iniciativas e começar» em 360×800 (hit-area/emulação CDP) | — | — | → Q2 |
| BETA-J5-03 | Atrito | harness/PWA | prompt nativo do SO não exibido no ambiente de teste (instalável ok) | — | — | → Q2 (reteste em navegador real) |
| BETA-J5-04 | Atrito | frontend | Ajuda/Aparência só dentro da campanha | — | — | → Q2 |
| BETA-J5-05 | Atrito | frontend | banner offline sem botão de reconexão | — | — | → Q2 |
| BETA-J1-01 | Polimento | frontend | logout só no menu da conta | — | — | → Q2 |
| BETA-J1-02 | Polimento | produto/decisão | reset só autenticado por decisão de segurança (BF/S-01; `password-change.route.js`) | — | — | **justificado** |
| J3-05 | Polimento | frontend (+ DTO) | servidor guarda `die`/`modifier` no evento `combat` e no `rolled` (`combat.route.js:405-418`), mas o snapshot só persiste/exibe `initiative` (`combat.js:131-139`) | — (polimento; painel pode ler do feed; se quiser pós-reload sem feed, Q2 registra pedido de DTO) | — | → Q2 |
| BETA-J4-02 | Polimento | frontend | etiquetas coladas na projeção textual | — | — | → Q2 |
| BETA-J5-06 | Polimento | frontend | splash sem texto/indicador no frame | — | — | → Q2 |
| BETA-J5-07 | Polimento | frontend | tema reverteu 1× após re-login (frame único) | — | — | → Q2 |
| BETA-J5-08 | Polimento | frontend | barra inferior sobre botões da Ajuda em 1 frame | — | — | → Q2 |
| BETA-J1-05 (fora de contagem) | Polimento/harness | harness | token truncado em log da ferramenta de teste | — | — | **justificado** (não é bug) |
| BETA-J2-01 (fora de contagem) | Resolvido | — | cofre do perfil vazio no P4; resolvido nas Jornadas | — | — | **justificado** (resolvido) |
| **Q1-01 (novo, latente)** | Bloqueador em produção >50 sockets | backend/WS | `ws.js:397` usava IP do peer (proxy Fly) no teto por IP → limite global de 50 sockets/instância | XFF direito em `clientIpFromRequest` (`ws.js:76-89`) | `ws-limits.test.js` (IP real via XFF) | **corrigido** |

**Totais:** 24 achados de produto = **1 corrigido** (BETA-J1-03) · **4 justificados** (BETA-J1-06, BETA-J1-02, BETA-J2-03, BETA-J4-04) · **19 → Q2** (J2-02/J4-03/J5-01 com raiz de servidor mitigada). +1 achado latente de servidor corrigido (Q1-01). Nenhum Bloqueador/Atrito de backend aberto sem justificativa.

## Digest para o Q2 (frontend/PWA)

1. **Novo frame WS antes do 4408:** `{"type":"error","code":"too_many_connections","scope":"user"|"ip","limit":12|50,"retryable":true}` seguido de close `4408 too_many_connections`. O cliente deve (a) tratar esse frame como aviso de **limite atingido** (não «sem rede»), (b) oferecer «tentar de novo»/reconectar com backoff, e (c) não travar escrita por estado de conexão quando HTTP está ok (BETA-J5-01/J2-02/J4-03).
2. **Limite padrão agora 12/usuário e 50/IP real** (não 5); `wsClient` do servidor não conta sockets em fechamento. O harness de 6 jornadas deixou de derrubar a conta; reconexões imediatas também têm folga.
3. **BETA-J5-02:** `app/web/src/context/AuthContext.jsx` `iniciar()` cai em `catch` e seta `setupRequired: true` em **erro de rede** (`AuthContext.jsx:53`) — é daí que vem «A mesa ainda não foi configurada» no boot offline; separar «erro de rede/sem cache» de `setupRequired`.
4. **BETA-J4-01:** `Biblioteca.jsx` (`NpcDetalhe`/`NpcEditor`, ~linhas 468-476 e 587-595) lê `dados.statblock` como documento plano; a API devolve `{ statblock: { id, name, statblock: { ac, hp, abilities, … }, createdAt, updatedAt } }` (e os valores chegam completos — provado em `beta-q1.test.js`). Ler `dados.statblock.statblock` (ou normalizar no cliente).
5. **J3-02/J3-04:** servidor já rejeita teste de morte para morta (`409 not_dying`) e aplica cura > 0 → `conscious` por contrato; esconder o botão de teste para morta e pedir confirmação de ressurreição são mudanças de UI.
6. **J3-01:** V+D é expressão `1d20` (sem campo `mode`/`advantage`/`disadvantage`; contrato §4.4 proíbe). UI precisa permitir V e D simultâneos e anunciar cancelamento.
7. **J3-05:** se o painel precisar da conta da iniciativa após reload sem feed, avisar o owner/backend (hoje só `initiative` no snapshot; `die`/`modifier` estão no evento `combat` do feed e no `rolled` do from-sheets).
8. **Docs de contrato a atualizar (fora do destino deste card):** `app/docs/fase-b/contrato-api.md:458` e `app/docs/fase-b/arquitetura.md:294` ainda citam «5 sockets/usuário».

## Higiene / git

- Arquivos alterados/criados: `app/server/src/ws.js`, `app/server/src/config.js`, `app/server/test/ws.test.js`, `app/server/test/ws-limits.test.js`, `app/server/test/beta-q1.test.js`, `evidencia/pos-fase-b/correcoes-q1-backend.md`.
- `?? .tmp-p3-pyramid/` é pré-existente (P3) e não foi tocado; nenhuma pendência de outro card misturada. Add apenas dos arquivos acima; sem push (Q3 empurra).
- Commit local: `fix(server): correcoes dos achados do beta`.
