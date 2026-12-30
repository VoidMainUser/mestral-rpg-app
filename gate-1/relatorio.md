# Gate 1 — Relatório final da Fase B (app reconstruído, publicado)

- **Card:** BFin · **Data:** 2026-12-29 (America/Sao_Paulo, UTC-03:00) · **Autora:** technical-architect
- **Destino (único lugar de escrita):** `C:\Users\jonna\Documents\mestral-rpg-ui-driven`
- **Original `C:\Users\jonna\Documents\mestral-rpg-app`:** somente leitura; **não** foi acessado neste card; o `web\` do original **nunca** foi lido.
- **Estado:** **Fase B entregue e publicada** (Fly + GitHub), com a matriz de paridade em `OK 20 · PARCIAL 3 · FALHA 0` e as suítes verdes. As ressalvas honestas estão nas §3.5 e §7.

---

## 1 · O que foi entregue (com caminhos absolutos e commits)

| Card | Entrega | Caminho principal | Commit(s) na `main` |
|---|---|---|---|
| **S** | Splashscreen da marca (web/mobile) nos artefatos de UX e no protótipo | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\12-splashscreen.md` | `24a88b0` |
| **B1** | Arquitetura, contrato de API, modelo de dados, plano, paridade inicial, deploy e ADRs 0010–0015; README com «Propostas futuras» | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0010-arquitetura-fase-b.md` … `ADR-0015-deploy-github-fly.md` | `f96e590` |
| **B2** | Servidor Fastify 5 + SQLite WAL (migrações 001–013, 75 rotas HTTP + `/ws`, regras de morte/V-D, catálogo SRD) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\` · `app\docs\fase-b\implementacao-servidor.md` | `a9190d7`, `3f48d39`, `dd0f01d` |
| **B3** | Interface React 19 + Vite 8 + PWA sem biblioteca (36 rotas + 404, 5 abas, compositor 2 linhas, tema claro, splash, offline/outbox) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\` · `app\docs\fase-b\implementacao-web.md` | `db87659`, `ec5a728`, `4eb52a6`, `3ddb392` |
| **B4** | QA: matriz de paridade final (23 linhas) + e2e no app real (dois viewports) e evidência | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md` · `evidencia\fase-b\resumo-validacao.md` · `evidencia\fase-b\paridade-relatorio.md` | `969ff17` |
| **B5** | Revisão de segurança/autorização/limites (S-01…S-10; matriz das 75 rotas + WS; `npm audit` 0 vulnerabilidades) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\seguranca.md` | `53ee939` |
| **B6** | Gate final independente: R2-01…R2-17 (3 Bloqueador · 7 Atrito · 7 Polimento); fidelidade visual ao protótipo confirmada (sem redesenho) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\revisao-final.md` | `bd9fb30` |
| **BF** | Correções de backend (10 achados: S-01, S-03, S-04, S-05, S-06, S-08, S-09, S-10, F7, R2-16) + suíte nova | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\correcoes-backend.md` · `app\server\` | `2c3bb16` |
| **FF** | Correções de frontend (9 achados: R2-03, R2-06, R2-09, R2-10, R2-14, R2-15, R2-17, UI do S-01, retrato e2e); revalidação e2e 67/67 nos dois viewports | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\correcoes-frontend.md` · `evidencia\fase-b\pos-correcoes-frontend\` · `app\web\` | `a80d2cb` |
| **BG** | GitHub: repositório `VoidMainUser/mestral-rpg-app` apagado (autorizado), recriado vazio e público, `main` publicada (fast-forward) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\github-push.md` | `d0d50a2` |
| **BFly** | Fly.io: `fly.toml`, `Dockerfile`, `.dockerignore`, `litestream.yml`; deploy do app novo no app `mestral-rpg` (release v3) e verificação em produção | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\fly-deploy.md` · `app\fly.toml` · `app\Dockerfile` · `app\litestream.yml` | `a9d98da` |
| **BFin** | Este relatório + README em estado final | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\relatorio.md` · `C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md` | commit `docs: relatorio final da fase B e README em estado final` (HEAD após este card) |

**Código de produção:** `app\server` (Fastify 5, SQLite WAL, `app\server\src`, `migrations`, `test`) e `app\web` (React 19, Vite 8, PWA, `app\web\src`, `sw`, `test`). **Docs da Fase B (10):** `app\docs\fase-b\{arquitetura,contrato-api,modelo-dados,plano-implementacao,deploy-fly,paridade-escopo,paridade-final,implementacao-servidor,implementacao-web,seguranca}.md`. **Evidência:** `evidencia\fase-b\` — `resumo-validacao.md`, `paridade-relatorio.md`, `correcoes-backend.md`, `correcoes-frontend.md`, `github-push.md`, `fly-deploy.md`, `pos-correcoes-frontend\` (harness, logs, results JSON, 48 prints) e `screenshots\` (60 do B4 + 2 de produção). Total **111 PNG** em `evidencia\fase-b\`.

---

## 2 · Estado do deploy

| Item | Estado real (conferido neste card) |
|---|---|
| **App Fly** | `mestral-rpg` · região **`iad`** · URL **https://mestral-rpg.fly.dev** · release **v3** (`complete`, 2026-12-30T00:54:27Z) · imagem `deployment-01MB26ZESPR11E0V002SGWQW6G` (136 MB) · Machine `8745346b67d008` (`shared-cpu-1x` 512 MB, `auto_stop`/`auto_start`) · volume `mestral_data` (`vol_v390nyo1k6d887xv`, 1 GB) · check HTTP `1/1 passing` |
| **Isolamento de dados** | App novo usa `/data/fase-b/mestral.db` (schema `013-death-save-events.sql`), `/data/fase-b/uploads`, `/data/fase-b/backups`; o DB antigo `/data/mestral.db` (schema `012`, 344 KB) **permanece intacto** |
| **Segredos** | `flyctl secrets list -a mestral-rpg` vazio antes e depois; nenhum segredo versionado no git |
| **Resposta agora (curl)** | `HEAD https://mestral-rpg.fly.dev/` → **200** (`text/html`, `content-length: 5702`) · `GET /api/health` → **200** `status: ok`, `schemaVersion: 013-death-save-events.sql` · `GET /api/auth/status` → **200** `{"setupRequired":true}` (primeiro acesso do dono preservado) |
| **Repositório GitHub** | **https://github.com/VoidMainUser/mestral-rpg-app** · **PÚBLICO** (`isPrivate: false`) · branch `main` · `gh api …/branches/main` = `a9d98da7b31f45e9d8fcfeef0cd14ebb6dee5caa` (igual ao local antes deste card) |
| **Git local** | `main` limpa; `HEAD` antes deste card `a9d98da7b31f45e9d8fcfeef0cd14ebb6dee5caa`; `git ls-remote origin main` = mesmo hash; 32 commits antes do commit final deste card |

### Como rodar local

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/app
npm install                 # workspaces server + web (Node >= 22)
npm run build               # Vite + ícones + PWA -> app/web/dist
npm start                   # servidor em http://localhost:3000 (serve dist + /api + /ws)
# desenvolvimento com hot reload (dois terminais):
npm run dev                 # servidor na :3000
npm run dev:web             # Vite na :5173 com proxy /api e /ws -> :3000
```

Variáveis úteis do servidor: `PORT` (padrão 3000), `HOST`, `DATA_DIR` (padrão `./data`), `DB_PATH`, `UPLOADS_DIR`, `BACKUPS_DIR`, `COOKIE_SECURE`, `NODE_ENV=production` (aplica CSP/headers). Para uma base descartável use `DATA_DIR=<dir-temporario>`.

### Como testar

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/app
npm test                    # workspaces: server 18 arquivos · 105/105; web 10 arquivos · 97/97
npm run smoke               # servidor child com DATA_DIR temporário: health/setup/campanha/WS/rolagem -> SMOKE OK
# revalidação e2e (Chromium/Playwright, fora do projeto para DB):
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/evidencia/fase-b/pos-correcoes-frontend
python revalidacao.py 1280  # e 360, com DATA_DIR novo (ver correcoes-frontend.md §4)
```

---

## 3 · Paridade e qualidade

### 3.1 Matriz de paridade (`app\docs\fase-b\paridade-final.md`, 23 linhas)

| Status | Linhas | Itens |
|---|---|---|
| **OK** | **20** | 1 acesso (setup/login/logout/troca de senha) · 2 campanhas · 3 convites · 5 mesa/WS · 6 rolagem 2D · 7 V/D · 8 ficha · 9 template · 10 combate · 11 testes de morte · 12 catálogo SRD · 13 NPCs/biblioteca · 14 notas/sessões/handout · 16 retrato · 17 PWA/offline · 18 tema claro · 19 splash · 21 acessibilidade/mobile · 22 erros/estados · 23 licença |
| **PARCIAL** | **3** | 4 aceite com conta existente (servidor 200/idempotente; e2e dirigiu só o jogador já membro) · 15 export/import (servidor e download UI OK; **reimport pela UI** com `death_save` coberto só por `export-import.test.js`) · 20 ajuda 1º uso (apontamento/cartão exercitados; «Rever» não dirigido) |
| **FALHA** | **0** | — |
| **SEM TESTE** | **0** | — |

Histórico: B4 tinha `OK 13 · PARCIAL 5 · FALHA 4 · SEM TESTE 1`; BF/FF fecharam as falhas e o sem-teste. Nenhuma linha está sem teste declarado.

### 3.2 Veredictos dos gates

- **B4 (QA):** veredicto **REPROVADO** no momento do card — 55 OK / 9 FALHA / 1 NV em 65 checagens por viewport, com falhas F1–F7 (entrega ao jogador, Caderno/NPC, turno do caído, foco no Esc, reimport com `death_save`). Todas foram tratadas: F1–F4 eram confoundos do harness (FF reescreveu e provou 67/67 nos dois viewports), F5/F6 corrigidos no harness/UI, F7 corrigido no servidor (BF).
- **B6 (gate final):** veredicto **REPROVADO** no momento do card — **3 Bloqueador · 7 Atrito · 7 Polimento** (R2-01…R2-17); confirmou fidelidade visual/estrutural ao protótipo aprovado, **sem redesenho**. Todos os 17 achados foram abordados por BF (10) e FF (7); **0 aberto**.

### 3.3 Achados por classe e resolução

| Origem | Total | Resolvidos | Onde |
|---|---|---|---|
| B4 (F1–F7) | 7 | **7** (F1–F4/F5 no FF, F6 no FF, F7 no BF) | `evidencia\fase-b\correcoes-backend.md` · `correcoes-frontend.md` |
| B5 (S-01…S-10) | 10 (1 Bloqueador · 5 Atrito · 4 Polimento) | **10** (S-01, S-03, S-04, S-05, S-06, S-08, S-09, S-10 no BF; S-02, S-07 no FF) | `app\docs\fase-b\seguranca.md` · `correcoes-backend.md` · `correcoes-frontend.md` |
| B6 (R2-01…R2-17) | 17 (3 Bloqueador · 7 Atrito · 7 Polimento) | **17** (10 no BF, 7 no FF) | `gate-1\revisao-final.md` · `evidencia\fase-b\correcoes-*.md` |

Destaques de segurança resolvidos: **S-01** reset delegado (tomada de conta global) foi **removido** e substituído por `POST /api/auth/change-password` autenticado (senha atual; revoga todas as sessões); **S-03** idempotência escopada ao dono; **S-04** import não cria mais membership de terceiros nem oráculo de e-mails; **S-05** health/metrics com cache de 5 s e cota 120/min/IP; **S-06** teto de sockets WS (5/usuário, 50/IP, close 4408); **S-02/S-07** outbox por conta e limpeza no 401 com cache do SW escopado; **S-08/S-09/S-10** docs alinhados, Zod estrito, retrato restrito a GM/criador. `npm audit` do B5: **0 vulnerabilidades** (não reexecutado depois; sem mudança de dependências).

### 3.4 Testes — números reais (executados neste card, 2026-12-29 ~22:00 BRT)

| Comando | Resultado |
|---|---|
| `cd app\server && npm test` | **18 arquivos · 105/105 testes verdes** (3,48 s), exit 0 |
| `cd app\web && npm test` | **10 arquivos · 97/97 testes verdes** (3,45 s), exit 0 |
| `cd app\web && npm run build` | **ok** — `index-CNaX_1TI.js` 263,06 kB (gzip 82,79) + 13 chunks, CSS 88,24 kB, `sw.js` versão `02c48d3473d3` com **22 arquivos** no precache, **sem aviso** de chunk >500 kB |
| e2e pós-FF (`pos-correcoes-frontend`, evidência do card FF) | **67/67 OK em 1280×720 e 67/67 em 360×800**; 0 `pageerror`, 0 overflow, 0 contraste < AA |
| `npm run smoke` (evidência do BF/BFly) | **SMOKE OK** (health `013`, setup 201, campanha 201, WS subscribe, rolagem 1d20 + evento WS) |

### 3.5 Aberto / não verificado (com motivo)

- **Smoke completo com cookie em produção:** não executado de propósito — o `setup` criaria a conta mestre na base nova e o dono perderia o «primeiro acesso» (não há rota de exclusão de conta). Validado localmente com a mesma árvore (`npm run smoke`).
- **WS autenticado pelo proxy do Fly:** não testado em produção (depende do item acima); o handshake não autenticado foi provado (fecha 4401) e o WS autenticado foi provado localmente.
- **Paridade PARCIAL (3 linhas):** linha 4 (aceite de conta de *outra* mesa até o fim no e2e), linha 15 (reimport pela UI; servidor coberto por teste), linha 20 (reabrir apontamento «Rever»).
- **Migração dos dados antigos** (`/data/mestral.db`, schema 012 → 013): decisão do dono, não feita.
- **Backup externo/Litestream e alerta `MestralOOM`:** não habilitados/configurados (externos; decisão do dono).
- **Ambiente limitado:** leitor de tela real (NVDA/VoiceOver/TalkBack), aparelho físico (teclado virtual, `safe-area`/notch), Safari/Firefox, zoom 200%, alto contraste do Windows, instalação PWA pelo SO (`beforeinstallprompt`), seletor de arquivo do SO para importar (o retrato foi dirigido via `setInputFiles`), frames de flash do tema e `prefers-reduced-motion` da splash — não verificáveis neste ambiente; cobertura por DOM/aria/teclado em Chromium headless e testes.
- **`npm audit`:** não reexecutado neste card (resultado do B5 permanece; dependências não mudaram).

---

## 4 · Decisões do dono pendentes e propostas futuras

**Decisões do dono pendentes (operacionais/pós-deploy):**
1. **Criar a conta mestre de produção** no primeiro acesso (`https://mestral-rpg.fly.dev/primeiro-acesso`) — preservado de propósito.
2. **Migrar ou não os dados do app antigo** (`/data/mestral.db`, schema 012) para `/data/fase-b/mestral.db` (schema 013) — exige decisão e script próprio; hoje convivem separados.
3. **Habilitar backup externo** (Litestream/`litestream.yml` já aponta para `/data/fase-b/mestral.db`, desligado por padrão; workflow de backup com secret `FLY_API_TOKEN`) e o alerta `MestralOOM` no Grafana.

**Propostas futuras:** mantidas na seção «Propostas futuras» do `C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md` (nada de Fase C foi iniciado).

---

## 5 · Tabela dos 13 itens do briefing + itens novos no app reconstruído

Base: `app\docs\fase-b\paridade-final.md` (23 linhas) e evidência e2e pós-FF. Legenda: **OK** = entregue, testado e exercitado no e2e; **PARCIAL** = entregue e testado, com subfluxo e2e declarado como não dirigido (motivo); **FALTA** = inexistente.

| # | Item do briefing | Linha(s) da matriz | Status no app reconstruído |
|---|---|---|---|
| 1 | Acesso (setup do mestre, login, logout, senha) | 1 | **OK** (reset delegado removido por S-01; troca autenticada `change-password` provada em teste + e2e) |
| 2 | Campanhas + convites (gerar/listar/revogar/prévia/aceite, papéis GM/jogador) | 2, 3, 4 | **PARCIAL** (convite de conta nova OK; aceite com conta de *outra* mesa não dirigido até o fim no e2e — linha 4) |
| 3 | Mesa em tempo real (feed 9 tipos, sussurro, presença, retomada, filtro) | 5 | **OK** |
| 4 | Dados no servidor | 1–23 (servidor real) | **OK** (Fastify + SQLite WAL, migrações 001–013, 75 rotas + WS; testes de autorização/audiência) |
| 5 | Rolagem 2D determinística (CD/veredito, privada, idempotência, fila offline) | 6 | **OK** |
| 6 | Ficha 5e 2024 com derivados, edição dono/GM, selos, rolagens | 8 | **OK** |
| 7 | Combate (iniciativa, ordem, turnos, condições, vinculado, iniciar das fichas, encerrar) | 10 | **OK** |
| 8 | Catálogo SRD 5.2.1 (14 tipos, 1.326) + biblioteca de NPCs com compartilhamento por campos | 12, 13 | **OK** |
| 9 | Notas `gm_only` × públicas, sessões, crônica, handouts | 14 | **OK** |
| 10 | Export/import JSON (GM, v2, sem sussurros, dedupe) | 15 | **PARCIAL** (servidor + download UI OK; reimport pela UI coberto só por teste de servidor — linha 15) |
| 11 | PWA instalável + leitura offline + fila | 17 | **OK** (instalação pelo SO não verificável — NV; manifest/SW/offline testados e e2e) |
| 12 | Licença e créditos | 23 | **OK** |
| 13 | Criação de personagem por template 5e 2024, editável | 9 | **OK** |
| **N1** | Testes de morte (0 PV, 3×3, cobrança no turno, cura, marcação GM, skip) | 11 | **OK** |
| **N2** | Vantagem/desvantagem por expressão (`2d20kh1/kl1`, sem `mode`) | 7 | **OK** |
| **N3** | Tema claro (antes do paint, persistência no dispositivo) | 18 | **OK** |
| **N4** | Splash da marca (1×/sessão, ≤1,2 s, dispensa, reduced-motion) | 19 | **OK** (frames/reduced-motion: NV declarado) |
| **N5** | Aceite de convite logado (conta existente — ADR-0012) | 4 | **PARCIAL** (servidor idempotente; e2e dirigiu só jogador já membro) |

**Total dos 13 itens do briefing:** **11 OK · 2 PARCIAL · 0 FALTA**. **Itens novos (5):** **4 OK · 1 PARCIAL · 0 FALTA**.

---

## 6 · Conferência real no disco (neste card)

- `app\server` e `app\web` existem; `npm test` executado nos dois; `npm run build` do web executado (saídas na §3.4).
- `app\docs\fase-b\` — 10 arquivos: `arquitetura.md`, `contrato-api.md`, `deploy-fly.md`, `implementacao-servidor.md`, `implementacao-web.md`, `modelo-dados.md`, `paridade-escopo.md`, `paridade-final.md`, `plano-implementacao.md`, `seguranca.md`.
- `evidencia\fase-b\` — 6 `.md` (`resumo-validacao.md`, `paridade-relatorio.md`, `correcoes-backend.md`, `correcoes-frontend.md`, `github-push.md`, `fly-deploy.md`) + `pos-correcoes-frontend\` (harness, logs, results, 48 prints) + `screenshots\` (60 B4 + 2 produção) + `retrato-ff.png` = **111 PNG**.
- `gate-1\revisao-final.md` existe (22.430 bytes); `gate-0\relatorio.md` existe (32.206 bytes).
- `app\fly.toml` (843 B), `app\Dockerfile` (3.097 B), `app\.dockerignore` (330 B), `app\litestream.yml` (466 B) existem.
- `git status --short` vazio; `git log --oneline -15` conferido; `git ls-remote origin main` == local antes do commit final (`a9d98da…`).
- URL de produção: `HEAD /` 200; `/api/health` 200 `status ok` / schema `013`; `/api/auth/status` 200 `setupRequired: true`.
- Repositório remoto: público, `main` em `a9d98da7b31f45e9d8fcfeef0cd14ebb6dee5caa` (API do GitHub).

---

## 7 · Higiene

- **Escrita só no destino:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`gate-1\relatorio.md`, `README.md` e o commit final). Nada foi escrito no original nem fora do projeto (scripts/DB temporários de QA/BF/B6/BFly ficaram em scratch dos perfis, fora do repo).
- **Original `C:\Users\jonna\Documents\mestral-rpg-app`:** não acessado neste card; o `web\` do original **nunca** foi lido em nenhum card da Fase B (BFly leu só `fly.toml`/`Dockerfile`/`.dockerignore`/`litestream.yml`; B5 só `docs/adr/`).
- **Sem segredos no git:** `git ls-files` sem `.env`, chaves, `*.db`/`*.sqlite`; `git grep` sem padrões de token/chave fora de `evidencia/`; `flyctl secrets list` vazio; nenhum token impresso ou colado.
- **Sem Fase C:** nada novo foi iniciado; o commit final contém apenas este relatório e o README.

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\revisao-final.md` → gate B6 (R2-01…R2-17), veredicto e fidelidade visual.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md` → matriz 23 linhas (OK 20 · PARCIAL 3 · FALHA 0).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\seguranca.md` → B5, achados S-01…S-10 e matriz de autorização.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\correcoes-backend.md` · `correcoes-frontend.md` → achados → correção → verificação (BF/FF).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\resumo-validacao.md` · `pos-correcoes-frontend\` → e2e B4 e revalidação FF (67/67 nos dois viewports).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\github-push.md` · `fly-deploy.md` → repositório e deploy de produção.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md` → Gate 0, 13 itens originais, decisões ratificadas (ADR-0007/0008/0009).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\README.md` → estado final, produção, comandos, mapa de pastas e «Propostas futuras».
