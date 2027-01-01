# Plano de implementação — Fase B (Mestral RPG)

- **Card:** B1 · **Data:** 2026-12-29 · **Base:** `arquitetura.md`, `contrato-api.md`, `modelo-dados.md`, `deploy-fly.md`, `paridade-escopo.md` e o pacote Fase A (`ux\00..12`, `decisoes\ADR-0001..0015`).
- **Regra-mestra:** a **interface não se redesenha** — o protótipo (`ux\07`, 36 rotas + 404) e o DS (`ux\05`) são a referência; o servidor reusa a lógica do original (`server\src`, somente leitura).
- **Frentes do quadro:** B2 (`backend-engineer`) · B3 (`frontend-engineer`) · B4 (`qa-engineer`) · B5 (`security-engineer`) · BF (`backend-engineer`, correções) · B6 (`reviewer`, gate final) · BG/BFly/BFin (`technical-architect`).

---

## 1 · Ordem de execução (dependências)

```mermaid
flowchart LR
  B1["B1 arquitetura (feito)"] --> B2["B2 servidor app\\server"]
  B1 --> B3["B3 interface app\\web"]
  B2 --> B4["B4 QA: paridade + e2e"]
  B3 --> B4
  B2 --> B5["B5 segurança: revisão"]
  B3 --> B5
  B4 --> BF["BF correções de backend"]
  B5 --> BF
  B4 --> B6["B6 gate final (reviewer)"]
  B5 --> B6
  BF --> B6
  B6 --> BG["BG GitHub: recriar repo + push"]
  B6 --> BFly["BFly Fly: deploy (mesmo app)"]
  BG --> BFly
  BFly --> BFin["BFin relatório final + README final"]
```

- **B2 e B3 em paralelo** sobre o contrato (`contrato-api.md`). Onde houver dúvida, o contrato vence; divergência vira registro em `implementacao-servidor.md`/`implementacao-web.md` e, se mudar contrato, ADR/emenda.
- **B4 e B5 em paralelo** depois de B2+B3 (QA não conserta; segurança não conserta). Achados viram BF.
- **B6** só depois de BF e com B4/B5 verdes/ressalvados.
- **BG/BFly/BFin** só depois do gate (publicar o que passou).

---

## 2 · O que cabe a cada frente

### 2.1 B2 — Servidor (`app\server`) · backend-engineer

Entregar:
1. `app\package.json` (workspaces `["server","web"]`; scripts raiz), `app\server\package.json` (`type:module`, Node ≥ 22).
2. `app\server\src\` — cópia adaptada de `server\src` do original (`arquitetura.md` §5) com:
   - 76 rotas HTTP (`contrato-api.md` §2 e §3) e `/ws`; schemas Zod estritos; respostas/erros do catálogo (§6);
   - **novos:** `routes/join.route.js` (ADR-0012), rotas `/hp`, `/death-save`, `/death-state` (ADR-0013), `combat/skip-turn`, `DELETE …/portrait`; módulos `death.js`, `hp.js`; `linkedSheetSummary` + `toCombat` com `deathState`/`deathSaves`; `combat` action `turn_skipped`; `canReadEvent` para `death_save`; `hp` event estendido; hook global de `Origin` (CSRF) e headers de segurança (`contrato-api.md` §7); `STATIC_DIR` padrão `app/web/dist`.
   - migrações `001…012` (cópia) + `013-death-save-events.sql` (SQL canônico em `modelo-dados.md` §4).
   - catálogo: copiar `server\catalog\srd-5.2.1.json` e `manifest.json` do original (14 tipos · 1.326 registros) e conferir no teste de contagem.
   - scripts: `smoke.mjs`, `backup.mjs`, `restore.mjs`, `start-runtime.mjs` adaptados a `app\` (não portados: `catalog-build.mjs` e `backup-externo.mjs` — drift D2/D4 em `docs\auditoria-drift.md`; o antigo `e2e-smoke.mjs` virou a suíte versionada `app/e2e`).
3. `app\server\test\` — Vitest de unidade e integração (`inject`) cobrindo no mínimo: derivados 5e (`sheet-calc*`), template (2 PUTs), rolagem determinística/idempotência (incl. `2d20kh1`/`2d20kl1` e `kept`), autorização por papel em cada rota (matriz `contrato-api.md` §8), audiência (sussurro, `gm`, `gm_only`, handout `gm_only` com `excerpt:''`, `privateNotes` fora de share/lista, rolagem privada), WS (subscribe/forbidden/4401/4403, entrega por audiência, presença, retomada `after`), combate (ordem, turnos, `advance`, `skip-turn`, condições, iniciar das fichas, encerrar), **morte** (nat 20/1/10+/2–9, 3/3, `not_dying`, dano em 0 PV, crítico = 2 falhas, excedente ≥ max → morte imediata, cura zera, marcação manual, `deathState`/`deathSaves` no DTO), `/hp` (temp, absorção, cura, excedente), `/join` (novo membro, já membro, convite inválido/revogado/expirado, sem sessão), retrato (POST/GET/DELETE, 2 MiB, magic bytes, 404 não-membro), export/import (v2, sussurros fora, dedupe), catálogo (busca/filtro/contagem), health/metrics.
4. `app\docs\fase-b\implementacao-servidor.md` — o que foi feito, mapa rota → arquivo, como rodar/testar, **saída real** de `npm test` e smoke, desvios do contrato (justificados), o que não ficou pronto.
5. Commits locais (`feat(server): …`, `test(server): …`), sem push.

Critérios de pronto (B2):
- [ ] `npm test` do workspace server verde (número real registrado); `npm run smoke` sobe servidor em `DATA_DIR` temporário e passa (health, setup, campanha, WS, rolagem `1d20`).
- [ ] 76 rotas mapeadas em `implementacao-servidor.md`; `/ws` funcional.
- [ ] Migrações aplicam do zero e sobre banco 012 existente; `events.id` preservados; `integrity_check` ok.
- [ ] Nenhum documento proibido lido/citado; `web\` do original intocado.
- [ ] Nenhum segredo em código/log; `Origin`/CSRF e headers conforme §7 do contrato.

### 2.2 B3 — Interface (`app\web`) · frontend-engineer

Entregar:
1. `app\web\` React 19 + Vite 8 consumindo `app\server` conforme o contrato:
   - **36 rotas + 404** (mapa §5) com router próprio de History API; 5 abas; shell público × shell de campanha; papéis GM/jogador/visitante sem nenhum controle do GM renderizado ao jogador (matriz `ux\03` §4);
   - **telas/estados/textos do protótipo** (`ux\07`) e **DS `ux\05`** copiado (100 tokens, C1–C23, tema claro `html[data-tema="claro"]` + script no `<head>`; controle em Ajuda → Este dispositivo → Aparência);
   - **splash** (`ux\12`/AC-106), **ajuda** em 3 camadas (apontamentos, cartão «Próximo passo»), compositor em 2 linhas, V/D por expressão com «descartado» derivado de `kept`, **teste de morte** (contador 3×3, banner `aria-live`, «Rolar teste de morte», «Pular turno», «Marcar à mão» no GM, `POST /death-save`/`/death-state`, `POST /hp`, `POST /combat/skip-turn`), **retrato** (Trocar/Remover, `DELETE /portrait`, AC-105), **aceite logado** (`/join`, «Entrar nesta mesa»), template (5 escolhas), combate, catálogo/NPC, notas/sessões/crônica, export/import, licença;
   - **WS:** `subscribe` por campanha, `after=<lastSeq>`, presença, dedupe por `id`/`requestId`, reconexão com backoff, 4401 → `/entrar?motivo=sessao`;
   - **offline/PWA:** manifest + service worker próprio (`arquitetura.md` §4.3/§9), precache do shell, cache de leitura escopado por usuário+campanha, outbox 50 (mensagens/sussurros/rolagens) com `requestId`, banners de conexão/nova versão/instalação; `/hp`, `/death-save`, `/death-state`, `/join`, ficha, notas, convites, export «precisa de conexão» (não enfileiram);
   - **acessibilidade e mobile:** 360×800 sem rolagem horizontal, alvos ≥ 44 px, foco visível, `aria`, Esc, redução de movimento, nada dependente de hover, contraste AA nos dois temas; `visualViewport` no compositor.
2. `app\web` com testes Vitest de componentes/hooks (mínimo: compositor/rolagem, contador de morte, segmented V/D, tema antes do paint, outbox, filtro de feed, guards de rota por papel).
3. `npm run build` real (gera `dist/` + `sw.js` + ícones) e app servido por `app\server`; abrir no Chromium (Playwright) nos 2 viewports e registrar o que viu.
4. `app\docs\fase-b\implementacao-web.md` — mapa tela/rota do protótipo → componente/arquivo; diferenças (se houver, justificadas); como rodar/buildar; não verificado.
5. Commits locais (`feat(web): …`, `test(web): …`).

Critérios de pronto (B3):
- [ ] `npm run build` ok; `npm start` (server) serve o app; 36 rotas + 404 navegáveis por URL direta (F5 funciona em qualquer rota).
- [ ] `npm test` do workspace web verde (número real).
- [ ] Visitante vê só a prévia do convite; jogador não tem ⚙/Privada/ações de GM nem no DOM; `gm_only`/`privateNotes`/sussurro/rolagem privada respeitados.
- [ ] Tema claro persiste e aplica antes do paint; splash 1× por sessão ≤ 1,2 s; offline de leitura + outbox; reconexão sem duplicar.
- [ ] Nenhum recurso externo (CDN/fonte); zero requisição a domínio de terceiros.

### 2.3 B4 — QA (`qa-engineer`)

Entregar: `app\docs\fase-b\paridade-final.md` (matriz item → tela → rota de API → teste → status; nenhuma linha sem teste ou marcada `SEM TESTE` com motivo) + e2e Playwright no app real (servidor com `DATA_DIR` temporário + `app\web` buildado) + evidência em `evidencia\fase-b\`:
- roteiro `ux\08` P-01…P-64 adaptado (mestre, jogador, visitante), 1280×720 e 360×800, teclado (Tab/Enter/Esc), tema claro;
- **privacidade por papel** (AC-043–049, 051): sussurro, `gm_only`, handout, NPC privado, rolagem privada, rota GM negada;
- **morte** (AC-077, 085): 0 PV, 3×3, 20/1/3 sucessos/3 falhas, cura, GM encerra/pula/marca;
- **V/D** (AC-076): 2d20, cancelamento, dano sem V/D;
- template (AC-072/073), export/import (AC-060/100), offline/reconexão (AC-041/042), splash (AC-106), convite logado (`/join`), retrato (AC-105), overflow/alvos/foco/contraste medidos;
- `npm test` de server e web.
- **Gate de prova R-11** (herdado de `ux\08`): o que não fecha em headless vai como **NÃO VERIFICÁVEL** com motivo (leitor de tela real, teclado virtual/safe-area em aparelho, frames com CPU throttling), e é demarcado para o fechamento da Fase B.
- Veredito APROVADO / COM RESSALVAS / REPROVADO; FALHAS com AC, esperado, obtido, print. Não conserta.

Critérios de pronto (B4): matriz completa; e2e rodados de verdade (nº de testes/asserções); prints nos 2 viewports; teardown provado; achados registrados sem edição de código.

### 2.4 B5 — Segurança (`security-engineer`)

Entregar `app\docs\fase-b\seguranca.md`: modelo de ameaças, matriz de autorização rota × papel × condição (conferida com `arquivo:linha`), achados `S-01…` classificados (Bloqueador/Atrito/Polimento) com cenário de abuso e correção mínima, cobrindo no mínimo: sessão/cookie/expiração/fixação, CSRF (`Origin`, `SameSite`, sem CORS), autorização e audiência no WS, `privateNotes`/`gm_only`/handout/sussurro/privada em histórico/export/WS, Zod em todo payload, SQL parametrizado, XSS (React/dangerouslySetInnerHTML/URLs), convite (entropia, revogação, expiração, uso), `/join`, reset de senha, rate limit/limites de corpo, headers (CSP, HSTS, nosniff, frame), estáticos/PWA (cache/outbox por conta, escopo, limpeza no logout), segredos fora do git, logs sem PII/segredos, `npm audit` real, export/import. Não conserta.

Critérios de pronto (B5): relatório com evidência; contagem bloqueador/atrito/polimento; `npm audit` registrado; o que não deu para verificar declarado.

### 2.5 BF — Correções de backend (`backend-engineer`)

Aplica os consertos de backend dos achados de B4/B5/B6 (e, se o contrato precisar mudar, atualiza `contrato-api.md`/`modelo-dados.md` + ADR/emenda), re-roda `npm test`/smoke e registra em `evidencia\fase-b\bf-correcoes.md` (achado → correção → teste). Critério de pronto: zero achado `Bloqueador` aberto; testes verdes; relação achado↔teste.

### 2.6 B6 — Gate final (`reviewer`)

Revisão do app reconstruído contra: protótipo (`ux\07`), paridade (`paridade-final.md`), arquitetura/contrato, testes, achados B4/B5/BF. Veredito e pendências que bloqueiam/publicação. Critério de pronto: parecer com decisão (aprovado/ajustes) e lista objetiva.

### 2.7 BG · BFly · BFin (`technical-architect`)

- **BG:** apagar `VoidMainUser/mestral-rpg-app` no GitHub (autorizado pelo dono), recriar vazio, `remote add origin`, `push -u origin main`; registro em `evidencia\fase-b\github-push.md`. (Ver `deploy-fly.md` §4: nome/visibilidade do repo.)
- **BFly:** `app\fly.toml` + `app\Dockerfile` (+ `.dockerignore`, `app\ops\prometheus-alerts.yml`, `.github\workflows\` na raiz do repo); deploy no app `mestral-rpg` (`iad`), volume `mestral_data` existente, **sem destruir** `/data/mestral.db` (novo `DB_PATH` em `/data/fase-b/`); verificação em produção (health, home 200, browser 2 viewports, WS, logs) em `evidencia\fase-b\fly-deploy.md`.
- **BFin:** relatório final da Fase B + README em estado final (URL de produção, repo, pendências/NV).

---

## 3 · Estratégia de testes

| Camada | Ferramenta | O que cobre | Onde |
|---|---|---|---|
| Unitário servidor | Vitest | `sheet-schema`/`sheet-calc*`, `dice` (kh/kl, `kept`), `death.js`, `hp.js`, `combat.js`, `events.js` (visibilidade), `handout.js`, `statblock-schema`, `transfer/format`, `catalog` (busca) | `app\server\test\` |
| Integração HTTP | Vitest + `app.inject` | toda rota: status, auth, validação Zod, erros do catálogo, idempotência, conflito, ETag/304, limites, eventos gravados | `app\server\test\` |
| Integração WS | Vitest + `ws` real | subscribe/forbidden, 4401/4403, presença, entrega por audiência, handout redigido, ordem, retomada `after`, `death_save`/`hp` | `app\server\test\` |
| Migrações | Vitest | 001→013 do zero; 012→013 sobre banco com eventos; ids/`sqlite_sequence`/`foreign_key_check` | `app\server\test\` |
| Componentes web | Vitest + Testing Library + jsdom | compositor, rolagem, 3×3 de morte, segmented V/D, tema antes do paint, splash, outbox, guards por papel, filtros | `app\web\src\**\*.test.jsx` |
| Aceitação e2e | Playwright (Chromium) | 36 rotas + 404 nos 2 viewports/2 temas; matriz R-11/E2E; privacidade por papel; offline/reconexão; splash; contraste/alvos/overflow/foco | B4 (script fora do `app\`, evidência em `evidencia\fase-b\`) |
| Contrato | revisão + testes de schema | `contrato-api.md` × código: rotas existentes, métodos, papéis, campos, códigos | B4/B5/B6 |
| Segurança | revisão + `npm audit` | `seguranca.md` (ameaças, matriz, achados) | B5 |
| Operação | smoke local + Fly | `npm run smoke`, health, deploy, logs | B2/BFly |

Cobertura mínima exigida (não é %; é lista de casos): cada rota do contrato tem ≥ 1 teste de sucesso e ≥ 1 de erro (auth/papel/validação); cada regra nova (morte, hp, join, skip-turn, portrait delete, V/D, deathState no DTO) tem teste dedicado; cada regra de audiência tem teste negativo (quem NÃO recebe).

---

## 4 · Critérios de pronto globais (gate da Fase B)

1. `app\server` e `app\web` no repo `main`, em `app\`, buildando e testando (`npm test`, `npm run build`) com resultado real registrado.
2. 76 rotas + `/ws` conforme `contrato-api.md`; 36 rotas de UI + 404 conforme mapa §5.
3. Nenhum documento proibido lido; nenhuma cópia de `web\` do original; código de UI é React novo a partir de `ux\05`/`ux\07`.
4. Paridade (B4) com **zero FALHA bloqueadora**; achados de segurança (B5) **zero Bloqueador**; BF aplicado; B6 aprovado.
5. Produção: `https://mestral-rpg.com.br` 200 + health ok, dados em volume, backup definido, logs sem segredo.
6. Evidência em `evidencia\fase-b\`; docs da Fase B em `app\docs\fase-b\`; README final em BFin.

---

## 5 · Mapa protótipo → rota real → serviço

Rotas reais do app (History API; mesma estrutura do protótipo sem `#`). A coluna **Serviço/API** lista os endpoints que a tela consome (contrato §2/§3) e o componente/aba do DS/IA.

### 5.1 Acesso e campanhas (9) — shell público

| # | Protótipo (`ux\07`) | Rota real | Serviço / API | AC |
|---|---|---|---|---|
| 1 | `#/` | `/` | `GET /api/auth/status` + `GET /api/auth/me` + `GET /api/campaigns` → redireciona (`/primeiro-acesso`, `/entrar` ou `/campanhas`) | AC-104 |
| 2 | `#/primeiro-acesso` | `/primeiro-acesso` | `GET /api/auth/status`, `POST /api/auth/setup` | AC-052 |
| 3 | `#/entrar` | `/entrar` | `POST /api/auth/login`; link para `/redefinir-senha`, `/licenca`, convite (`?voltar`) | AC-053 |
| 4 | `#/redefinir-senha` | `/redefinir-senha` | `POST /api/auth/password-reset` (`?token=`) | AC-054 |
| 5 | `#/convite/:token` | `/convite/:token` | `GET /api/invites/:token`, `GET /api/auth/me`; com sessão: `POST /api/invites/:token/join` (**novo**) | AC-055, AC-044 |
| 6 | `#/convite/:token/aceitar` | `/convite/:token/aceitar` | `POST /api/invites/:token/accept` (conta nova) · com sessão: `/join` | AC-056 |
| 7 | `#/licenca` | `/licenca` | `GET /api/catalog/license` (pública) | AC-057 |
| 8 | `#/campanhas` | `/campanhas` | `GET /api/campaigns`, `POST /api/campaigns`, `POST /api/auth/logout` | AC-058, 059 |
| 9 | `#/campanhas/importar` | `/campanhas/importar` | `POST /api/campaigns/import` | AC-060 |

### 5.2 Shell da campanha (27) — `/c/:id/*`

| # | Protótipo (`ux\07`) | Rota real | Serviço / API | AC |
|---|---|---|---|---|
| 10 | `#/c/:id/mesa` | `/c/:id/mesa` | `GET /api/campaigns/:id/events?tail=1` / `?after=`; `POST /messages`, `/whispers`, `/rolls`; WS `/ws` (`subscribe`, `event`, `presence`) | AC-061–070, 041–042, 045, 047, 049, 006, 065, 066 |
| 11 | `#/c/:id/ficha` | `/c/:id/ficha` | `GET /api/campaigns/:id/characters`; `GET /api/characters/:fid/sheet` (para PV/resumo) | AC-071 |
| 12 | `#/c/:id/ficha/novo` | `/c/:id/ficha/novo` | `GET /api/catalog/types`, `/search`, `/entries/:type/:index`; `POST /api/campaigns/:id/characters`; `PUT /api/characters/:fid/sheet` (×2) | AC-072, 073 |
| 13 | `#/c/:id/ficha/:fid` | `/c/:id/ficha/:fid` | `GET /api/characters/:fid/sheet`; `POST /rolls`; `POST /characters/:fid/hp` (**novo**); `POST /characters/:fid/death-save` (**novo**); `POST …/death-state` (GM, **novo**); `GET /api/uploads/:upid` | AC-074–077, 105 |
| 14 | `#/c/:id/ficha/:fid/editar` | `/c/:id/ficha/:fid/editar` | `GET /sheet`; `PATCH /api/characters/:fid`; `PUT /sheet`; `POST/DELETE …/portrait` (**DELETE novo**); `DELETE /api/characters/:fid` | AC-078, 105, 091, 051 |
| 15 | `#/c/:id/combate` | `/c/:id/combate` | `GET /api/campaigns/:id/combat`; `PATCH/DELETE …/combatants/:cid`; `POST/DELETE …/conditions`; `POST /combat/advance`; `POST /combat/skip-turn` (**novo**); `POST /combat/end`; `POST …/death-save`, `…/death-state`, `…/hp` | AC-079, 081–086 |
| 16 | `#/c/:id/combate/iniciar` | `/c/:id/combate/iniciar` | `POST /api/campaigns/:id/combat/from-sheets` (e `GET /combat` para o estado ativo) | AC-080 |
| 17 | `#/c/:id/caderno` | `/c/:id/caderno` | `GET /api/campaigns/:id/notes` | AC-087 |
| 18 | `#/c/:id/caderno/notas/nova` | `/c/:id/caderno/notas/nova` | `POST /api/campaigns/:id/notes` | AC-088 |
| 19 | `#/c/:id/caderno/notas/:nid/editar` | `/c/:id/caderno/notas/:nid/editar` | `GET/PATCH/DELETE /notes/:nid`; `POST /handouts`; `GET /sessions` (seletor) | AC-088, 089, 091 |
| 20 | `#/c/:id/caderno/notas/:nid` | `/c/:id/caderno/notas/:nid` | `GET /notes/:nid`; `POST /handouts` (GM) | AC-087, 089, 046, 047 |
| 21 | `#/c/:id/caderno/sessoes` | `/c/:id/caderno/sessoes` | `GET /api/campaigns/:id/sessions` | AC-090 |
| 22 | `#/c/:id/caderno/sessoes/nova` | `/c/:id/caderno/sessoes/nova` | `POST /api/campaigns/:id/sessions` | AC-090 |
| 23 | `#/c/:id/caderno/sessoes/:sid/editar` | `/c/:id/caderno/sessoes/:sid/editar` | `GET/PATCH /api/campaigns/:id/sessions/:sid` | AC-090 |
| 24 | `#/c/:id/caderno/sessoes/:sid` | `/c/:id/caderno/sessoes/:sid` | `GET /sessions/:sid`; `GET /notes` (vinculadas públicas) | AC-090 |
| 25 | `#/c/:id/biblioteca` | `/c/:id/biblioteca` | `GET /api/catalog/types`, `GET /api/catalog/search?q=&type=&limit=` | AC-092 |
| 26 | `#/c/:id/biblioteca/catalogo/:tipo/:slug` | `/c/:id/biblioteca/catalogo/:tipo/:slug` | `GET /api/catalog/entries/:type/:index`; `POST /api/statblocks/from-catalog` (GM) | AC-093 |
| 27 | `#/c/:id/biblioteca/npcs-da-mesa` | `/c/:id/biblioteca/npcs-da-mesa` | `GET /api/campaigns/:id/statblocks` (projeção) | AC-094, 048 |
| 28 | `#/c/:id/biblioteca/npcs-da-mesa/:nid` | `/c/:id/biblioteca/npcs-da-mesa/:nid` | `GET /api/campaigns/:id/statblocks` (filtra pelo `id`; só campos projetados) | AC-094, 048 |
| 29 | `#/c/:id/biblioteca/minha` | `/c/:id/biblioteca/minha` (GM) | `GET /api/statblocks` | AC-095 |
| 30 | `#/c/:id/biblioteca/minha/novo` | `/c/:id/biblioteca/minha/novo` (GM) | `POST /api/statblocks` | AC-095 |
| 31 | `#/c/:id/biblioteca/minha/:nid/editar` | `/c/:id/biblioteca/minha/:nid/editar` (GM) | `GET/PUT /api/statblocks/:id` | AC-095 |
| 32 | `#/c/:id/biblioteca/minha/:nid` | `/c/:id/biblioteca/minha/:nid` (GM) | `GET /api/statblocks/:id`; `PUT/DELETE …/share`; `POST /statblocks/:id/duplicate`; `DELETE /statblocks/:id` | AC-095, 096 |
| 33 | `#/c/:id/campanha` | `/c/:id/campanha` (GM) | `GET /api/campaigns/:id` (membros); `DELETE /members/:uid`; `POST /members/:uid/password-reset` | AC-097, 098 |
| 34 | `#/c/:id/campanha/convites` | `/c/:id/campanha/convites` (GM) | `POST/GET/DELETE /api/campaigns/:id/invites` | AC-099 |
| 35 | `#/c/:id/campanha/ajustes` | `/c/:id/campanha/ajustes` (GM) | `PATCH /api/campaigns/:id`; `GET /api/campaigns/:id/export`; `DELETE /api/campaigns/:id` | AC-100 |
| 36 | `#/c/:id/ajuda` | `/c/:id/ajuda` | Sem API de jogo (preferências locais: tema/apontamentos); `GET /api/auth/me`; link `GET /api/catalog/license` | AC-101, 102, 024–034 |
| — | `#/qualquer-outra` (404) | `/*` (catch-all da SPA) | Nenhuma API; «Página não encontrada» + `Ir para Minhas campanhas` | AC-103 |

Nota: rotas GM (`/c/:id/campanha*`, `/c/:id/biblioteca/minha*`, `/c/:id/ficha/novo` quando bloqueada, `/c/:id/combate/iniciar`) são **guardadas no cliente** (redirecionam com «Só o mestre da mesa faz isso.» / `AC-050`) **e** no servidor (403/404) — o servidor é a autoridade.

---

## 6 · Riscos de execução e pontos de atenção para as frentes

1. **`contract-api.md` é a fonte única** — se B2 precisar divergir (ex.: idempotência de `combat`), registrar desvio e atualizar contrato/ADR antes de B3 consumir.
2. **`/hp` × `PUT /sheet`** — B3 deve usar `/hp` para dano/cura/excedente; `PUT /sheet` só para editores/descanso/template (e o 2º PUT de PV do template).
3. **`deathState` no DTO** — B3 não deve derivar morte localmente; usa `combatants[i].deathState` e `linked.deathSaves`.
4. **Estáticos no servidor** — `STATIC_DIR` deve apontar para `app\web\dist`; B3 não pode assumir outro servidor de produção (dev usa Vite 5173 só localmente).
5. **Roteamento** — sem dependência nova de router; History API + fallback SPA (já existente no servidor).
6. **PWA/SW** — não copiar nada de `web\` do original; escrever do zero conforme `docs/pwa.md` (permitido) e `arquitetura.md` §4.3/§9; escopo de cache por usuário/campanha.
7. **CSP e o script de tema/splash** — se o HTML usar script inline no `<head>`, a CSP deve usar hash (`arquitetura.md` §7 item 5) — coordenar B3 × B2.
8. **Dados antigos no volume** — BFly não destrói `/data/mestral.db`; usa `DB_PATH` novo.
9. **Sem `kanban_create`** nas frentes; achados que exigem card novo vão por comentário no card atual.
10. **Nada reportado sem execução real** — testes, build, e2e e smoke precisam de saída real no comentário/metadata.

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` — componentes, reuso, execução, limites.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` — 76 rotas, WS, erros, autorização.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\modelo-dados.md` — migração 013, índices.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-escopo.md` — matriz inicial escopo → tela → rota → teste.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\deploy-fly.md` — deploy e operação (fatos do original).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\README.md` — «Índice de telas e rotas» (36 + 404) e o que é simulado × real.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md` — AC-001…AC-106, roteiro P-01…P-64, gate de prova R-11.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` §4 e §7 — matriz GM×jogador e rotas de entrada por papel.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0010…0015` — decisões da Fase B.
