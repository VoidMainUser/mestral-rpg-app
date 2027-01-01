# Paridade de escopo — Fase B (matriz inicial)

- **Card:** B1 · **Data:** 2026-12-29 · **Atualização (31/12/2026):** esta é a **matriz inicial B1** — histórica. O auth v2 (ADR-0016…0023) reformou a linha 1 (setup/login/logout/troca autenticada; reset por código do mestre removido no BF/S-01; depois recuperação por e-mail e `change-password`), a linha 3 (convite por e-mail) e acrescentou conta/exclusão, landing e membros. Matriz atual: `paridade-final.md` (23 linhas da Fase B + linhas 24–41 do auth v2); rotas: `docs/api/referencia.md` §10 (88). · **Base:** escopo herdado = briefing (13 itens, `gate-0\relatorio.md` §6) + `ux\00` (inventário dos 70 endpoints/8 tipos de evento) + `ux\10` (testes de morte) + `ux\11` (V/D) + `ux\12` (splash) + tema claro (ADR-0009) + decisões do Gate 0: aceite de convite com conta existente (ADR-0012), testes de morte na Fase B (ADR-0013), V/D por expressão (ADR-0014), retrato (A11/R-03).
- **Uso:** linha de base para o card **B4** (`paridade-final.md`), que deve transformar cada linha em teste executado com nome de arquivo e status. **Nenhuma linha desta matriz deve ficar sem teste na versão final** — o que não tiver vai como `SEM TESTE` com motivo.
- **Legenda de teste previsto:** `U` = unitário (Vitest, servidor) · `I` = integração HTTP (`app.inject`) · `W` = integração WS · `C` = componente (Vitest/jsdom) · `E` = e2e Playwright (2 viewports · 2 temas) · `M` = medição e2e (MED-360/MED-ALVO/MED-FOCO/MED-CONTRASTE de `ux\08`).
- **Rotas reais:** mapa completo (36 + 404) em `plano-implementacao.md` §5.

---

## 1 · Matriz — escopo herdado → tela → rota → teste previsto

| # | Item do escopo | Fonte | Tela no protótipo (`ux\07`) | Rota real (app) | Serviço / API | Teste previsto | AC |
|---|---|---|---|---|---|---|---|
| 1 | **Acesso**: setup do mestre, login, logout, reset de senha por código do GM | briefing #1; UX-§7 | `#/primeiro-acesso`, `#/entrar`, `#/redefinir-senha` | `/primeiro-acesso`, `/entrar`, `/redefinir-senha` | `GET /auth/status`, `POST /auth/setup`, `/auth/login`, `/auth/logout`, `GET /auth/me`, `POST /campaigns/:id/members/:uid/password-reset`, `POST /auth/password-reset` | I (setup 1ª vez + 409; login 401/429; logout revoga; reset uso único/expira/sessões antigas), E (P-05; reset ponta a ponta — NV no A9), U (hash/argon2) | AC-052, 053, 054; AC-098 |
| 2 | **Campanhas**: listar, criar (só nome), renomear, arquivar, excluir | briefing #2 | `#/campanhas`, `#/c/:id/campanha/ajustes` | `/campanhas`, `/c/:id/campanha/ajustes` | `GET/POST /campaigns`, `PATCH/DELETE /campaigns/:id` | I (criação idempotente; só GM; cascata; 403 jogador), E (AC-058/059/100) | AC-058, 059, 100 |
| 3 | **Convites**: gerar link (1–168 h), lista, revogar, prévia pública, aceite por conta nova | briefing #2 | `#/c/:id/campanha/convites`, `#/convite/:token`, `#/convite/:token/aceitar` | idem | `POST/GET/DELETE /campaigns/:id/invites`, `GET /invites/:token`, `POST /invites/:token/accept` | I (token só na criação; retry `token:null`; revogado/expirado/usado 404; `409 email_taken`; aceite desfaz usuário se convite venceu), E (P-07, P-10, P-11) | AC-055, 056, 099, 044 |
| 4 | **Aceite de convite com conta existente** (novo — ADR-0012) | Gate 0 §3.5; A11/R-04 | `#/convite/:token` (sessão ativa: «Entrar nesta mesa»), `#/convite/:token/aceitar` | idem | `POST /invites/:token/join` (**novo**) | I (novo membro → 200 + membership `player`; já membro → 200 `alreadyMember`; sem sessão → 401; inválido → 404; Origin ≠ → 403; não consome convite se já membro), E (visitante logado em outra mesa entra em 1 passo) | AC-056 (estendido), AC-038 |
| 5 | **Mesa em tempo real**: feed cronológico único (9 tipos), mensagem, sussurro GM↔jogador, presença, retomada por sequência, filtro | briefing #3; `ux\00` §3 | `#/c/:id/mesa` | `/c/:id/mesa` | `GET /campaigns/:id/events?tail=1|after=`, `POST /messages`, `/whispers`, `/rolls`, WS `/ws` (`subscribe`, `event`, `presence`) | W (entrega por audiência; sussurro só o par; `gm` só GM; presença; ordem; `subscribe` sem membership `forbidden`; 4401/4403), I (paginação `after/limit/tail`; dedupe), E (P-14…P-19; AC-061–070), M (AC-062) | AC-061–070, 041, 042, 045, 063, 064, 018 |
| 6 | **Rolagem 2D determinística**: autoridade do servidor, CD opcional, veredito no cliente, rolagem privada do GM, idempotência, fila offline | briefing #5; `ux\00` §5.2 | `#/c/:id/mesa` (compositor + folha Expressão/CD) | idem | `POST /campaigns/:id/rolls` | U (`dice`: `2d20kh1/kl1`, `kept`, limites, RNG injetável), I (201/retry 200; `dc` 0–100; chave extra 400; `invalid_notation`; `gm` só GM), E (AC-006, 065, 066, 041, 042, 069), C (compositor 1 gesto) | AC-006, 065, 066, 041, 042, 049, 069 |
| 7 | **Vantagem/desvantagem** por expressão, cancelamento V+D, dois d20 no feed | `ux\11`; ADR-0008/0014 | `#/c/:id/mesa` (chip Dado/Expressão), `#/c/:id/ficha/:fid` (segmento Dado) | idem | `POST /campaigns/:id/rolls` (`2d20kh1`/`2d20kl1`; **sem campo `mode`**) | U (`kh/kl` + `kept`), I (chave `mode` → 400), C (segmented 3 opções; selo Vantagem/Desvantagem; descartado riscado+rotulado; cancelamento → `1d20`), E (AC-076) | AC-076, 066, 075 |
| 8 | **Ficha 5e 2024**: derivados no servidor, dono/GM editam, leitura membro, selos Calculado/Manual, rolagens da ficha | briefing #6; `ux\00` §5.1 | `#/c/:id/ficha`, `#/c/:id/ficha/:fid`, `#/c/:id/ficha/:fid/editar` | idem | `GET/PATCH/DELETE /characters/:id`, `GET/PUT /characters/:id/sheet` | U (`sheet-schema` validações; `deriveSheet` CA/PV/iniciativa/perícias/salvaguardas/ataques/espaços/preparadas), I (404 não-membro; 403 jogador em ficha alheia; `409` conflito; `issues` PT-BR; `ETag`/304; evento `hp`), C (folha/selos), E (AC-051, 071, 074, 075, 078) | AC-051, 071, 074, 075, 078 |
| 9 | **Template de personagem** (5 escolhas; nível 1; editável) | briefing #13; ADR-0003 | `#/c/:id/ficha/novo` | idem | `GET /catalog/*`, `POST /characters`, `PUT /sheet` (×2) | C (contagem exata de perícias; subespécie; bloqueio), I (sheet gerado é aceito pelo PUT; PV = max), E (P-08/P-09; AC-072, 073) | AC-072, 073 |
| 10 | **Combate**: iniciar das fichas, avulsos/vínculo, ordem/turno/rodada, condições, dano/cura, encerrar | briefing #7; `ux\00` §5.3 | `#/c/:id/combate`, `#/c/:id/combate/iniciar` | idem | `GET/POST /combat`, `/combat/from-sheets`, `/roll-initiatives`, `/combatants`, `/combatants/:id/conditions`, `/combat/advance`, `/combat/end` | U (`combat.js`: ordem, preservação do turno, roll initiative), I (matriz GM×jogador; 409 `combat_active`/`no_characters`/`no_linked_combatants`; auditoria de iniciativa; evento `combat`), E (AC-079–084, 086) | AC-079–084, 086 |
| 11 | **Testes de morte** (novo — ADR-0013): PV 0 → Caída + contador 3×3; cobrança no turno do caído; GM rola/pula/marca; cura zera; excedente | `ux\10`; ADR-0007 (ratificado) | `#/c/:id/ficha/:fid` (bloco de morte), `#/c/:id/combate` (linha/banner) | idem | `POST /characters/:id/hp` (**novo**), `POST /characters/:id/death-save` (**novo**), `POST /characters/:id/death-state` (**novo**), `POST /combat/skip-turn` (**novo**); `deathState`/`deathSaves` no DTO do combate | U (`death.js`: 20→1 PV; 1→2 falhas; 10+→sucesso; 2–9→falha; 3/3; excedente ≥ max → morte imediata; dano em 0 PV = 1 falha/2 crítico; cura zera; marcar estável/morta/caída; `not_dying`), I (`/hp` temp/absorção/cura/excedente; `/death-save` atômico (sheet+rolls+evento); `/death-state` só GM; `/skip-turn` avança sem cobrar), W (`death_save` público), C (3×3; banner `aria-live`; botão 48; marcação GM), E (AC-077, 085; GM encerra/cura antes → não cobra) | AC-077, 085, 084 |
| 12 | **Catálogo SRD 5.2.1** (14 tipos · 1.326 registros; busca; licença pública) | briefing #8, #12; `ux\00` §5.4 | `#/c/:id/biblioteca`, `#/c/:id/biblioteca/catalogo/:tipo/:slug`, `#/licenca` | idem | `GET /catalog/search`, `/types`, `/entries/:type/:index`, `/license` | U (contagem 1.326/14; busca NFD; pontuação; fallback PT→EN; cache), I (503 quando snapshot ausente/corrompido), E (AC-092, 093, 057) | AC-092, 093, 057 |
| 13 | **Biblioteca de NPCs** (privada do GM; copiar do catálogo; duplicar; compartilhar por 18 campos; `privateNotes` nunca) | briefing #8; `ux\00` §5.5 | `#/c/:id/biblioteca/minha*`, `#/c/:id/biblioteca/npcs-da-mesa*` | idem | `GET/POST/PUT/DELETE /statblocks*`, `/from-catalog`, `/duplicate`, `GET/PUT/DELETE /campaigns/:id/statblocks*` | I (só GM; NPC de outro GM 404; share 1–18 campos; projeção sem `privateNotes`; duplicar não herda share), E (AC-094, 095, 096, 048) | AC-048, 094, 095, 096 |
| 14 | **Notas** (`gm_only` padrão × `public`), **sessões** e **crônica** (sessão + notas vinculadas), **handout** com aviso proporcional | briefing #9; `ux\00` §5.6 | `#/c/:id/caderno*`, `#/c/:id/caderno/sessoes*`, leitor da nota | idem | `GET/POST/PATCH/DELETE /campaigns/:id/notes*`, `/sessions*`, `POST /handouts` | I (`gm_only` 404 para jogador; evento só em transição pública sem corpo; `session_id` inválido 400; excluir sessão desvincula; handout `excerpt:''` para não-GM), W (handout redigido), E (AC-046, 047, 087–090, 091) | AC-046, 047, 087–091 |
| 15 | **Export/import JSON** (`mestral-campaign` v2; importa v1/v2; sussurros fora; dedupe) | briefing #10; `ux\00` §5.7 | `#/c/:id/campanha/ajustes`, `#/campanhas/importar` | idem | `GET /campaigns/:id/export`, `POST /campaigns/import` | U (`format`: tetos simétricos; rejeição de v3), I (só GM; sussurros ausentes; 8 MiB → 413; dedupe `200`; transação única recolhe em erro; limite de import), E (AC-060, 100) | AC-060, 100 |
| 16 | **Retrato** (novo — A11/R-03): avatar, trocar (PNG/JPEG/WebP ≤ 2 MiB), remover, leitura por membro, some com o personagem | briefing #6 (herdado); `ux\00` §2.7 | `#/c/:id/ficha` (avatar), `#/c/:id/ficha/:fid/editar` (Retrato) | idem | `POST …/portrait`, `GET /uploads/:id`, `DELETE …/portrait` (**novo**) | I (magic bytes; 2 MiB → 413; 403 não-dono; não-membro 404; substituir apaga o anterior; DELETE 204 e arquivo removido; DELETE do personagem apaga), E (AC-105) | AC-105 |
| 17 | **PWA instalável + leitura offline + outbox** | briefing #11; `docs\pwa.md` | `#/c/:id/mesa` (banners, selo «guardado no aparelho», fila) | todas (shell) | `GET /manifest.webmanifest`, `/sw.js` (estáticos), `GET /campaigns*` (cache), `POST /messages|/whispers|/rolls` (outbox) | U (gerador do SW: precache exato, versão hash, nunca cacheia `/api` no precache), C (registro só em produção; banners; outbox 50; replay mesmo `requestId`), I (`Cache-Control`/ETag/304), E (offline lê cache escopado; reconexão drena sem duplicar; escopo limpo no logout) | AC-041, 042, 023, 053 |
| 18 | **Tema claro** (escuro padrão; do dispositivo; antes do paint) | ADR-0009 | Ajuda → Este dispositivo → Aparência; qualquer tela | `/c/:id/ajuda` | **Nenhuma API** (localStorage `mestral.tema`) | C (script no `<head>`; `data-tema`; segmented; `aria-pressed`), E+M (AC-024–AC-034; contraste AA nos 2 temas; alvos; sem flash; 3 papéis veem o mesmo tema) | AC-024–034, 028, 029 |
| 19 | **Splash de abertura** (card S) | `ux\12`; ADR-0009 | `#splash` (cold start) | todas (camada) | **Nenhuma API** (sessionStorage `mestral.splash.visto`) | C (1× por sessão; dispensa por toque/Enter/Esc/Espaço; reduced-motion; sem armadilha de foco), E+M (AC-106: visível ≤ 1,2 s; 2 viewports/2 temas; contraste; 0 overflow; splash nativo do PWA = NV) | AC-106 |
| 20 | **Ajuda de primeiro uso** (3 camadas: apontamento, cartão «Próximo passo», vazio que ensina), glossário, licença | `ux\03` §6; ADR-0002 | Apontamentos nas 5 abas, cartão na Mesa, `#/c/:id/ajuda`, `#/licenca` | idem | Sem API (localStorage `mestral.ajuda.v1.<userId>`); `GET /catalog/license` | C (apontamento por aba; dispensar/reabrir; cartão 3 passos), E (AC-035, 036, 037, 101, 102) | AC-035–037, 101, 102 |
| 21 | **Acessibilidade e mobile 360×800** (transversal) | briefing; `ux\03` §9 | todas | todas | — | C (foco, aria, Esc, sub-abas) + E+M (AC-001–023, 028–031, 103, 104; 2 viewports) | AC-001–023, 103, 104 |
| 22 | **Erros, estados e papéis** (vazio/carregando/erro/offline; honestidade de botões; 404) | `ux\03` §8; §4 | todas + 404 | todas | — | C (estados; guards por papel), E (AC-037–040, 043, 050, 103), I (403/404 sem vazamento) | AC-037–040, 043, 050, 103 |
| 23 | **Licença e créditos** (SRD 5.2.1 · CC BY 4.0) | briefing #12 | `#/licenca` | `/licenca` | `GET /catalog/license` | I (conteúdo e URLs), E (AC-057) | AC-057 |

**Resumo:** 23 linhas · 13 itens do briefing (cobertos pelas linhas 1–18, 20, 23) + 6 acréscimos (4 convite logado, 7 V/D, 11 morte, 16 retrato, 18 tema, 19 splash) + 2 transversais (21, 22). Zero itens do briefing em falta.

---

## 2 · Cobertura de telas do protótipo (36 rotas + 404)

- As **36 rotas + 404** de `ux\07` estão mapeadas uma a uma para rota real + API em `plano-implementacao.md` §5 (tabela de 36 linhas + catch-all).
- **Rotas de UI sem API própria (só estáticas/estado):** `/` (redirecionador), `/licenca` (usa API pública), `/c/:id/ajuda` (preferências locais + link licença). Todas as demais consomem ao menos uma rota do contrato.
- **Telas com mudança funcional em relação ao protótipo (simulado → real):** Mesa (WS real, retomada por sequência, presença), Ficha (derivados/validação no servidor, retrato real), Combate (DTO com `deathState`/`deathSaves`, `skip-turn`, `death-save`/`death-state`, `/hp`), Convite (aceite logado `/join`), PWA (service worker real), Login/setup (cookie real), Rolagem (servidor, `requestId`). Nenhuma tela nova é criada; nenhuma tela é redesenhada.
- **Itens que o protótipo simula e a Fase B torna reais (checklist B4/B6):** PWA/SW/cache, login/senha/cookie, rolagem determinística, WS/retomada, retrato upload, `requestId` idempotente, expiração de sussurro (30 dias), reset por código.

---

## 3 · Itens de servidor que mudaram de decisão no Gate 0 (o que entra × o que fica fora)

| Item (de `ux\02`/`gate-0` §3.6) | Decisão do Gate 0 | Efeito na Fase B |
|---|---|---|
| Aceite de convite com conta existente | **Incluir** (rota mínima — ADR-0012) | `POST /invites/:token/join` + UI `#/convite/:token` (linha 4) |
| Testes de morte (rota/estado/evento/`deathState`) | **Incluir** (ADR-0013, ratifica ADR-0007) | `/death-save`, `/death-state`, `/hp`, `/combat/skip-turn`, `death_save` (013), DTO do combate (linha 11) |
| V/D como expressão (`kh/kl`) | **Incluir** como está (ADR-0014) | nenhuma mudança de servidor; cliente compõe (linha 7) |
| Tema claro do dispositivo | **Ratificado** (ADR-0009) | nenhum dado/rota no servidor (linha 18) |
| Retrato (A11/R-03) | **Incluído** no pacote aprovado | `DELETE /portrait` (linha 16) |
| Rótulo da rolagem viajar para todos | **Implementado (RL1, 31/12/2026)** | Aditivo, fora do escopo original da Fase B: `POST /rolls` aceita `label` opcional → `rolls.label` (migração `015-roll-label.sql`) + `payload.label` no evento `roll` (contrato §2.8; evidência `evidencia\pos-fase-bl1-roll-label.md`). Cosmético: não afeta o ADR-0014. |
| PV de combatente avulso | **Adiado** | Avulso sem PV (AC-084 retificado) |
| Sair da campanha pelo jogador | **Adiado** | Fora |
| Reset (redefinição da própria senha pelo GM / fluxo autenticado) | **Adiado** | Fora (só o código do GM existente) |
| Crônica no servidor | **Adiado** | Crônica = sessão + notas no cliente (já o desenho) |

---

## 3.1 · Auth v2 — o que entrou depois (card U4, 30/12/2026)

| Item | Decisão | Efeito na Fase B |
|---|---|---|
| Google Sign-In | **Incluído** (ADR-0016, GIS por ID token; sem Firebase/`client_secret`) | `POST /api/auth/google` + `gsi.js` (lazy) + CSP com 3 exceções |
| Cadastro aberto + ativação por e-mail | **Incluído** (ADR-0018) | `register`/`register/resend`/`verify-email`; `users.email_verified_at`; `403 email_not_verified` |
| Recuperação de senha por e-mail | **Incluído** (ADR-0017, Resend) | `forgot-password`/`reset-password`; `auth_tokens`; revoga todas as sessões |
| Excluir a própria conta | **Incluído** (ADR-0019) | `GET /api/auth/account/impact`, `POST /api/auth/account/delete`; FKs de anonimização (014) |
| Convite por e-mail | **Incluído** (ADR-0020) | `POST …/invites` reformado (`{email,note?,expiresInDays?}`, sem token), `…/resend`, lista com status, prévia estendida |
| Landing `/` + papéis por campanha | **Incluído** (ADR-0021) | conta sem papel global; `/setup` e `/primeiro-acesso` redirecionam; `/api/auth/setup` deprecada |
| Minha conta / Membros / sessão expirada | **Incluído** (ADR-0022) | `/auth/me` com provedores; `set-password`; `transfer-gm`; `memberships/me`; `/entrar?motivo=sessao&voltar=…&perdidos=N`; OG/meta |
| Domínio canônico nos links/e-mails | **Registrado** (ADR-0023) | links de e-mail e `canonical` em `https://mestral-rpg.com.br` |

> Deltas de nomenclatura/critério (o que substitui o desenho do U1/G1/M1) em `app\docs\fase-b\auth-v2\contrato-auth.md` §8. A linha «e-mail/SMTP» da §4 abaixo (fora de escopo na abertura) está **superada** pelo auth v2 — o e-mail transacional (Resend) passou a integrar a Fase B (ADR-0017). «Sair da campanha pelo jogador» (§3, adiado) entra pelo ADR-0022 (`DELETE /api/campaigns/:id/memberships/me`).

---

## 4 · Fora de escopo (não implementar na Fase B — ADR-0005 + §4 do relatório Gate 0)

Mapa tático/tabuleiro · áudio/voz/vídeo · dado 3D · push notifications · ~~e-mail/SMTP~~ (superado: ADR-0017 — e-mail transacional entrou no auth v2) · multissistema (só D&D 5e 2024 / SRD 5.2.1) · compartilhar ficha por link · impressão/PDF da ficha · upload além do retrato · «última linha usada» fixa no topo · lembretes/testes automáticos de condição · V/D automático por condição (só pista textual) · `mode` explícito de V/D · veredito por CA no servidor · acervo homebrew/marketplace · tradução do SRD. **Lista de «Propostas futuras» da raiz:** `README.md` do destino (seção criada neste card).

---

## 5 · Riscos de paridade (para B4 acompanhar)

| Risco | O que pode falhar | Como B4/B6 pegam |
|---|---|---|
| 3×3 de morte derivado de fonte errada | Cliente usa `successes/failures` local em vez de `linked.deathSaves`/`linked.deathState` | e2e mata → cura → mata: contador no Combat tem que bater com a Ficha e com o feed |
| Teste de morte fora do turno do caído | Botão aparece fora do turno ou o teste cobra sem o turno | e2e: caído fora do turno não mostra o banner; no turno mostra; GM «Pular turno» não cobra |
| `PUT /sheet` × `/hp` | UI usando `PUT /sheet` para dano não aplica excedente/falha | e2e: dano 20 em PV 5/máx 12 → `dead` imediato (excedente); dano 1 em 0 PV → 1 falha |
| V/D com campo proibido | Enviar `mode` → 400 silencioso | I: payload com `mode` → 400; C: chip envia `2d20kh1`/`2d20kl1` |
| `/join` com sessão de outra mesa | Botão «Entrar nesta mesa» chama rota errada / não aparece | e2e: visitante logado em outra mesa vê o botão e entra; sem sessão vê «Já tenho conta — entrar» |
| PWA com cache não escopado | Usuário B lê cache do usuário A | e2e: troca de conta/limpeza de cache; cache key inclui `userId|campaignId` |
| Splash bloqueando o app | Splash cobre a tela e exige toque | e2e: app montado por baixo; dispensa automática ≤ 1,2 s; Tab não fica preso |
| Rota real com F5 | 404 do servidor em `/c/:id/mesa` | e2e: F5 em toda rota (AC-104); fallback SPA no servidor |

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md` §3, §4, §6 — decisões do Gate 0, propostas fora de escopo, tabela dos 13 itens do briefing.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` — 70 rotas, 8 tipos de evento, regras de visibilidade, 18 tabelas.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md` — AC-001…AC-106 e gate de prova (R-11).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\10-testes-de-morte.md` · `ux\11-vantagem-desvantagem.md` · `ux\12-splashscreen.md` — escopo acrescentado no Gate 0.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\plano-implementacao.md` §5 — mapa completo das 36 rotas + 404 → serviço.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` — rotas e payloads referenciados nas linhas desta matriz.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0012…0014` — convite logado, morte, V/D.
