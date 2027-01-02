# Mestral RPG — reconstrução UI-driven (Fase B, auth v2 e tradução PT-BR publicadas)

**Estado atual (02/01/2027):** **Fase B entregue e publicada** (29/12/2026) e, sobre ela, já no ar em produção: **auth v2** (cadastro, Google GIS, e-mail Resend, recuperação de senha, exclusão de conta, convite por e-mail, conta/membros, landing pública e papéis por campanha — U4–U9, migração `014-auth-v2.sql`, release v12 em 31/12/2026), **domínio próprio** `mestral-rpg.com.br` (D1, 30/12/2026), **rodada IB** (ícones do topo, tema global, ajuda, rolagem) e **tradução PT-BR do catálogo** (overlay i18n: **1.326 entradas** = catálogo completo, 14 categorias — fases 1, 1b, 2, 3, 4, 5c, 6, 7, 7b e 8 entregues e revisadas de 1 a 8; **no ar a release v18** de 02/01/2027 BRT (commit `cf67f8e`), com as **1.326 entradas** — fases 1–8 todas em produção, nada da tradução pendente de deploy; `evidencia\pos-fase-b\deploy-r3b.md` §6.4). O relatório final da Fase B está em [`gate-1\relatorio.md`](C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\relatorio.md). A Fase A (UX) e o Gate 0 (aprovado pelo dono, com o splash da marca do card S) estão preservados em `ux\`, `decisoes\`, `evidencia\` e `gate-0\`.

| Onde | Endereço |
|---|---|
| **Produção (Fly.io)** | **https://mestral-rpg.com.br** (apex canônico; `www` → 301; `https://mestral-rpg.fly.dev` é alias) — app `mestral-rpg`, região `iad`, release **v18** (02/01/2027), banco novo em `/data/fase-b/mestral.db` (schema **`017-sessions-user-agent.sql`**); o DB antigo `/data/mestral.db` segue intacto |
| **Repositório (GitHub)** | **https://github.com/VoidMainUser/mestral-rpg-app** — público, branch `main` (HEAD local publicado) |
| **Relatório final da Fase B** | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\relatorio.md` |
| **Gate final (B6)** | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\revisao-final.md` |

- **O que é:** mesa online de D&D 5e 2024 (SRD 5.2.1) em pt-BR — mestre + jogadores, celular 360×800 primeiro e desktop 1280×720 — reconstruída **a partir da interface aprovada** na Fase A.
- **Regra da reconstrução:** o app original (`C:\Users\jonna\Documents\mestral-rpg-app`) foi lido **somente** no servidor / docs permitidos (inventário em `ux\00`), **somente leitura**; a interface atual do original (`web\`), designs anteriores e relatórios de terceiros **não** foram consultados.
- **Produção em estado atual:** `GET /api/auth/status` → `{"setupRequired":false,"providers":{"google":true,"email":true}}`; `/` abre a **landing pública** (Entrar / Criar conta). Depois do auth v2, `/setup` e `/primeiro-acesso` **não são mais telas** — o roteador só redireciona (`setupRequired=true` → `/criar-conta`; senão → `/entrar`), e a primeira conta nasce pelo cadastro comum (ADR-0018/0021).

---

## Como rodar local e como testar

### Rodar o app

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/app
npm install                 # workspaces server + web (Node >= 22)
npm run build               # Vite + ícones + service worker -> app/web/dist
npm start                   # servidor em http://localhost:3000 (serve dist + /api + /ws)
```

Desenvolvimento com hot reload (dois terminais):

```bash
npm run dev                 # servidor na :3000
npm run dev:web             # Vite na :5173 com proxy /api e /ws -> :3000
```

Variáveis do servidor: `PORT` (padrão 3000), `HOST`, `DATA_DIR` (padrão `./data`), `DB_PATH`, `UPLOADS_DIR`, `BACKUPS_DIR`, `COOKIE_SECURE`, `NODE_ENV=production` (aplica CSP/headers). Para base descartável, aponte `DATA_DIR` para um diretório temporário.

### Testar

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/app
npm test                    # server: 35 arquivos · 319/319 testes; web: 24 arquivos · 241/241 testes (real, 01/01/2027)
npm run smoke               # fluxo real: health, setup, campanha, WS subscribe, rolagem -> SMOKE OK
```

Revalidação e2e (Chromium/Playwright, 1280×720 e 360×800) — o harness está em `evidencia\fase-b\pos-correcoes-frontend\`:

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/evidencia/fase-b/pos-correcoes-frontend
python revalidacao.py 1280  # e depois 360, com DATA_DIR novo (ver correcoes-frontend.md §4)
```

Suíte E2E **versionada** (P1, 2026-12-29) — o harness descartável virou projeto em `app/e2e/` (Playwright, servidor efêmero + DB temporário + seed determinístico, 2 projetos: desktop 1280×720 e mobile 360×800):

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/app/e2e
npm install && npm run e2e:install   # uma vez: deps + Chromium
npm run e2e                          # build + server efêmero + seed + specs (18 specs, 84 test() × 2 projetos) + teardown
```

Detalhes, variáveis e como adicionar spec: [`app/e2e/README.md`](./app/e2e/README.md). Achados de harness/produto da construção: [`evidencia/pos-fase-b/e2e-achados.md`](./evidencia/pos-fase-b/e2e-achados.md).

### Abrir o protótipo da Fase A (opcional, referência visual)

```bash
python3 -m http.server 8123 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/07-prototipo
# abra http://localhost:8123/index.html
```

---

## Ver os artefatos no navegador (GitHub Pages)

Os artefatos da Fase A estão publicados no GitHub Pages (branch `main`, pasta raiz, sem build), prontos para enviar por link — sem login:

| Artefato | URL |
|---|---|
| **Índice** | **https://voidmainuser.github.io/mestral-rpg-app/** |
| Wireframes | https://voidmainuser.github.io/mestral-rpg-app/ux/04-wireframes/ |
| Design system | https://voidmainuser.github.io/mestral-rpg-app/ux/05-design-system/ |
| Mockups hi-fi | https://voidmainuser.github.io/mestral-rpg-app/ux/06-mockups/ |
| Protótipo navegável | https://voidmainuser.github.io/mestral-rpg-app/ux/07-prototipo/ |

- O índice da raiz (`index.html`) lista os quatro artefatos com uma linha cada, em CSS inline e sem CDN; `.nojekyll` desliga o Jekyll para servir os arquivos como estão.
- O protótipo guarda o estado no `localStorage` do próprio navegador e funciona em `https://`.
- Evidência da publicação (comandos, `status` do Pages, HTTP por URL e navegador): `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\github-pages.md`.

---

## Mapa de pastas

| Caminho | O que contém |
|---|---|
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server` | Servidor de produção — Fastify 5 + SQLite WAL, migrações 001–017, **96 rotas HTTP** + `/ws`, catálogo SRD (snapshot EN + overlay `pt-BR`), testes (35 arquivos · 319) |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web` | Interface de produção — React 19 + Vite 8 + PWA sem biblioteca, **50 rotas + 404** (`app/web/src/router.js`), tema claro (global no topo), ícones do topo, splash, offline/outbox, i18n do catálogo, testes (24 arquivos · 241; inclui o WIP `aj2-viewport.test.jsx` no worktree) e `dist\` |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs` | Documentação da Fase B (`fase-b\`: arquitetura, contrato de API, modelo de dados, plano, paridade, segurança, implementação servidor/web, deploy; `auth-v2\`: arquitetura/contrato/modelo/implementação/segurança do auth v2; `traducao-srd\`: proposta e revisões da tradução) |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\` | Fase A — inventário, pesquisa, jornadas, arquitetura de informação, wireframes, design system, mockups, protótipo, critérios de aceite, revisão crítica, morte, V/D, splash |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\` | ADRs 0001–0023 (Fase A: 0001–0009; Fase B: 0010–0015; auth v2/domínio/convite/conta: 0016–0023) |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\` | Evidência da Fase A (`\`), da Fase B (`fase-b\`: QA B4, correções BF/FF, GitHub, Fly, prints) e pós-Fase B (`pos-fase-b\`: CI, runbook/docs, auth v2 U4–U9, domínio, IB/PT — tradução —, beta) |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\docs\` | Documentação viva: `operacao\` (runbook, CI, domínio), `api\referencia.md` (88 rotas + WS do código), `auditoria-drift.md` |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\` | Relatório do Gate 0 (UX aprovada, 13 itens, decisões do dono) |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\` | `revisao-final.md` (gate final B6) e `relatorio.md` (relatório final da Fase B) |
| `app\fly.toml` · `app\Dockerfile` · `app\.dockerignore` · `app\litestream.yml` | Configuração de deploy no Fly.io (o deploy roda de `app\`: `fly deploy --remote-only -a mestral-rpg`) |

---

## Documentação

| Documento | Para quem / o quê |
|---|---|
| [`docs/operacao/runbook.md`](./docs/operacao/runbook.md) | Operar em produção (Fly): deploy, rollback por imagem, volume/SQLite WAL, backup/restore, segredos (só nomes), logs/health, escala e incidente — tudo com `arquivo:linha` |
| [`docs/api/referencia.md`](./docs/api/referencia.md) | Referência de API do código real: **88 rotas HTTP** (75 do núcleo + 13 do auth v2 — §10) + WS `/ws`, com método, auth/papel, payload, resposta, erros e divergências × `contrato-api.md` |
| [`app/README.md`](./app/README.md) | Guia de desenvolvimento: instalar, rodar server+web, variáveis, testes, e2e e build |
| [`docs/operacao/ci.md`](./docs/operacao/ci.md) | CI do GitHub Actions (jobs, reprodução local) e como ativar o deploy desligado |
| [`docs/auditoria-drift.md`](./docs/auditoria-drift.md) | Auditoria docs ↔ código (30/12/2026): drifts D1–D13 com evidência dos dois lados |
| [`docs/operacao/dominio.md`](./docs/operacao/dominio.md) | Domínio próprio `mestral-rpg.com.br` no Fly + registro.br: registros DNS, certificados, redirect `www`→apex, links/e-mails e Google |
| [`app/docs/fase-b/auth-v2/arquitetura-auth.md`](./app/docs/fase-b/auth-v2/arquitetura-auth.md) | Auth v2: Google GIS, Resend, env/secrets, fluxos e checklist operacional (implementado e no ar — U4–U9) |
| [`app/docs/fase-b/traducao-srd/proposta.md`](./app/docs/fase-b/traducao-srd/proposta.md) | Tradução PT-BR do catálogo (overlay i18n): formato, glossário, fases e gate `lint:i18n` |

---

## O que revisar primeiro (ordem recomendada para o dono)

1. **Relatório final da Fase B** — `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\relatorio.md` (entregas e commits, deploy, paridade/qualidade, testes reais, aberto/não verificado, decisões pendentes, tabela dos 13 itens + novos).
2. **App em produção** — abra **https://mestral-rpg.com.br** em 1280×720 e 360×800; a tela de primeiro acesso cria a conta mestra (preservada para você).
3. **Gate final da Fase B (B6)** — `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\revisao-final.md` (o que o revisor independente achou e como BF/FF resolveram).
4. **Paridade final** — `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md` (23 linhas: OK 20 · PARCIAL 3 · FALHA 0) e evidência em `evidencia\fase-b\resumo-validacao.md`, `correcoes-backend.md`, `correcoes-frontend.md`, `pos-correcoes-frontend\`.
5. **Deploy e repositório** — `evidencia\fase-b\fly-deploy.md` e `evidencia\fase-b\github-push.md`.
6. **Fase A / UX (referência visual)** — protótipo em `ux\07-prototipo\` (comando acima), jornadas em `ux\02-jornadas.md`, arquitetura de informação em `ux\03-arquitetura-informacao.md`, critérios em `ux\08-criterios-aceite.md` (AC-001…AC-106) e revisão crítica em `ux\09-revisao-critica.md`.
7. **Gate 0** — `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md`.

Outros HTMLs do pacote UX (cada um com README próprio):

```bash
# Wireframes lo-fi — A4
python3 -m http.server 8104 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/04-wireframes
# Design system «Vela e tinta» — A5/T
python3 -m http.server 8105 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/05-design-system
# Mockups hi-fi — A6
python3 -m http.server 8106 --directory C:/Users/jonna/Documents/mestral-rpg-ui-driven/ux/06-mockups
```

---

## Pendências do dono (estado em 31/12/2026)

1. ~~**Criar a conta mestra de produção**~~ — **feito** (`GET /api/auth/status` → `setupRequired:false`); depois do auth v2 a primeira conta nasce pelo cadastro comum (ADR-0018/0021) e `/setup` está deprecado.
2. **Migrar ou não os dados antigos** de `/data/mestral.db` (schema 012) para `/data/fase-b/mestral.db` (schema 014) — decisão à parte, exige script próprio; o DB antigo segue intacto.
3. **Backup externo e alerta:** o Litestream (`app\litestream.yml`, apontando para o DB novo) segue **desligado por padrão**; o workflow de backup externo (`backup.yml`/`backup-externo.mjs`) **não existe neste repo** (`docs/auditoria-drift.md` D4) e o alerta `MestralOOM`/Grafana **não está versionado** (D3) — o sinal disponível é `rssMb` no health e `/api/metrics`.
4. **E-mail real (Resend):** os registros de e-mail no registro.br já respondem (`_dmarc` → `v=DMARC1; p=none;`, `resend._domainkey` com chave `p=…`, `send` → CNAME `send.forge.rmta.net` com SPF `include:_spf.forge.rmta.net`; `nslookup` contra 8.8.8.8 em 31/12/2026). Falta confirmar o domínio como **Verified** no painel do Resend e fazer um envio real — a entregabilidade segue **não verificada** (`evidencia\pos-fase-b\deploy-auth.md`).
5. **Canal de contato oficial (DE-05):** endereço ainda pendente do dono; o e-mail de exclusão e o §7 da Política citam a Política de Privacidade até existir endereço.

---

## Índice de artefatos (caminhos absolutos)

### Fase B — produção e relatórios

| Artefato | Caminho absoluto |
|---|---|
| **Relatório final da Fase B (BFin)** | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\relatorio.md` |
| Gate final B6 (R2-01…R2-17) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\revisao-final.md` |
| Relatório do Gate 0 | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md` |
| Convenção de commits / fluxo | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\CONTRIBUTING.md` |
| Arquitetura (C4, componentes, execução, sessão/auth, PWA, backup, health, limites) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\arquitetura.md` |
| Contrato de API (88 rotas HTTP + WS, payloads Zod, erros, audiência) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` |
| Modelo de dados (001–013, índices; auth v2 = migração 014 em `auth-v2\modelo-auth.md`) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\modelo-dados.md` |
| Plano de implementação (B2–BFin, critérios de pronto) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\plano-implementacao.md` |
| Implementação do servidor | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\implementacao-servidor.md` |
| Implementação da interface web | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\implementacao-web.md` |
| Paridade de escopo (matriz inicial B1) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-escopo.md` |
| **Paridade final (23 linhas, pós-FF) + 2ª matriz auth v2 (linhas 24–41, U7)** | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md` |
| Segurança (S-01…S-10, matriz das rotas + WS) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\seguranca.md` |
| Deploy Fly + GitHub (decisões e fatos) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\deploy-fly.md` |
| Evidência — QA B4 (falhas F1–F7) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\resumo-validacao.md` |
| Evidência — correções backend (BF) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\correcoes-backend.md` |
| Evidência — correções frontend (FF) e revalidação e2e | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\correcoes-frontend.md` · `evidencia\fase-b\pos-correcoes-frontend\` |
| Evidência — publicação no GitHub (BG) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\github-push.md` |
| Evidência — deploy e verificação em produção (BFly) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\fly-deploy.md` |
| Prints da Fase B (111 PNG) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\` (`screenshots\` 62 + `pos-correcoes-frontend\` 48 + `retrato-ff.png`) |
| ADRs da Fase B e pós-Fase B | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0010-arquitetura-fase-b.md` … `ADR-0023-dominio-canonico-e-links.md` |

### Fase A — UX, decisões e evidência

| Artefato | Caminho absoluto |
|---|---|
| Inventário funcional verificado do original (A1) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\00-inventario-funcional.md` |
| Pesquisa, personas, princípios e cortes (A2) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\01-pesquisa.md` |
| Jornadas J01–J16 (A2) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\02-jornadas.md` |
| Arquitetura de informação (A3) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\03-arquitetura-informacao.md` |
| Wireframes lo-fi + README (A4) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\04-wireframes\index.html` · `README.md` |
| Design system «Vela e tinta» + README (A5/T) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\05-design-system\index.html` · `README.md` |
| Mockups hi-fi + README (A6) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\06-mockups\index.html` · `README.md` |
| Protótipo funcional navegável + README (A7) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\07-prototipo\index.html` · `README.md` |
| Critérios de aceite AC-001…AC-106 (A8) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\08-criterios-aceite.md` |
| Revisão crítica (A10, 19 achados) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\09-revisao-critica.md` |
| Testes de morte (D) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\10-testes-de-morte.md` |
| Vantagem e desvantagem (D) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\11-vantagem-desvantagem.md` |
| Splashscreen da marca (S) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\12-splashscreen.md` |
| ADRs 0001–0009 | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0001-abas.md` … `ADR-0009-tema-claro.md` |
| Evidência A9 (validação, prints) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\resumo-validacao.md` · `evidencia\screenshots\` |
| Correções pós-revisão A11 | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\correcoes-pos-revisao.md` · `evidencia\pos-revisao\` |
| Revalidação do splash (card S) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-splash.md` · `evidencia\pos-splash\` |

---

## Contagens resumidas (conferidas no disco em 2026-12-31)

| Item | Número |
|---|---|
| Abas primárias | 5 (Mesa · Ficha · Combate · Caderno · Biblioteca) |
| Rotas do app web | **50 rotas + 404** (`app/web/src/router.js`; `/setup` e `/primeiro-acesso` são só redirect pós-auth v2) |
| Telas no protótipo (Fase A) | 36 rotas + 404 |
| Telas nos wireframes | 58 (× 2 viewports = 116 quadros) |
| Telas nos mockups | 25 (× 2 = 50 quadros) |
| ADRs | **23** (ADR-0001…0009 Fase A + ADR-0010…0015 Fase B + ADR-0016…0023 auth v2/domínio/convite/conta) |
| Critérios de aceite | 106 (AC-001…AC-106) |
| API | **96 rotas HTTP** + 1 WS (`/ws`) (`app/server/test/contrato-rotas.test.js`; +2 rotas `/api/test/mail-outbox` só em `NODE_ENV=test/e2e`) |
| Testes | **server 35 arquivos · 319/319** · **web 24 arquivos · 241/241** (real, 01/01/2027; a contagem web inclui o WIP `aj2-viewport.test.jsx`, 7 testes, no worktree) · e2e 18 specs versionados × 2 projetos |
| Paridade final (23 linhas) | **OK 20 · PARCIAL 3 · FALHA 0 · SEM TESTE 0** |
| Achados B4 (F1–F7) | 7 → 7 resolvidos (BF/FF) |
| Achados B5 (S-01…S-10) | 10 → 10 resolvidos (BF/FF) |
| Achados B6 (R2-01…R2-17) | 17 → 17 resolvidos (BF/FF) |
| 13 itens do briefing no app reconstruído | **11 OK · 2 PARCIAL · 0 FALTA** (PARCIAL: convite-logado e reimport pela UI) |
| Itens novos (morte, V/D, tema claro, splash, convite-logado) | **4 OK · 1 PARCIAL** |
| Screenshots da Fase B | 111 PNG em `evidencia\fase-b\` |
| Última entrega registrada | deploy **v18** (DEP-R3b, 02/01/2027, commit `cf67f8e`, 1.326 entradas no ar) e, antes dele, FIX-BLOCOSPT (rótulos legíveis da prosa aninhada de `classes`/`backgrounds`, `fa06448`) e PT-23 (prosa aninhada em PT, `3e4cb96`) — antes, deploy v17, FIX-R3 (`497773c`) e FIX-SEARCH (`99d2652`, 01/01/2027) |

**Gate 0:** aprovado pelo dono (29/12/2026). **Fase B:** entregue e publicada — https://mestral-rpg.com.br · https://github.com/VoidMainUser/mestral-rpg-app. **Pós-Fase B no ar:** auth v2, domínio próprio, rodada IB e tradução PT-BR — **catálogo completo (1.326/1.326 entradas, fases 1–8)** na release **v18** de 02/01/2027 (commit `cf67f8e`; `evidencia\pos-fase-b\deploy-r3b.md` §6.4). **No repositório:** tradução PT-BR completa do catálogo — 1.326/1.326 entradas, 14 categorias, fases 1–8 com revisão independente; **toda ela já no ar** (nada da tradução pendente de deploy). **Sem Fase C iniciada.**

---

## Propostas futuras (em aberto — 31/12/2026)

> Ideias registradas para o dono decidir um dia; **nada** abaixo está no app, no contrato nem nos ADRs implementados. Fonte: `gate-0\relatorio.md` §4 e lacunas declaradas em `ux\11`/`ux\00`.
>
> **Entregues desde 29/12/2026 — saíram desta lista** (conferido no código em 31/12/2026): **E-mail / SMTP** (Resend: verificação de e-mail, redefinição de senha, convite por e-mail e exclusão — ADR-0017/0020; `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`; o reset por código do mestre foi removido no BF/S-01); **sair da campanha pelo jogador** (`DELETE /api/campaigns/:campaignId/memberships/me`, ADR-0022; GM precisa transferir, `409 gm_must_transfer`); **redefinição da própria senha pelo GM (fluxo autenticado)** (`POST /api/auth/change-password` e `POST /api/auth/set-password` — `password-change.route.js`, `auth.route.js`).

| Proposta | Por que (uma linha) |
|---|---|
| Mapa tático / tabuleiro | exigiria grade, tokens e movimento sincronizado — outro produto; a mesa hoje resolve na narração + Combate (ADR-0005). |
| Áudio / voz / vídeo | chamada de voz/vídeo exige infraestrutura de mídia (SFU/TURN) e moderação; a mesa usa o áudio da call externa. |
| Dado 3D | rolagem é 2D determinística no servidor (ADR-0015 do original); o 3D era decorativo e foi removido. |
| Push notifications (Web Push) | exige VAPID/serviço de push e consentimento; sem isso o feed/WS + badge já avisam quem está no app. |
| Multissistema (além de D&D 5e 2024) | dobra catálogo, ficha, regras e QA; o ADR-0014 do original mantém a costura `rulesets/` para o futuro. |
| Rótulo da rolagem («Furtividade») viajar para todos no evento | ~~o evento `roll` não carrega `label`; exigiria campo novo (e migração) para um ganho cosmético no feed.~~ **Implementado no RL1 (31/12/2026):** `POST …/rolls` aceita `label` opcional (≤ 60, sanitizado) → `rolls.label` (migração `015-roll-label.sql`) + `payload.label` no evento `roll`; contrato em `app\docs\fase-b\contrato-api.md` §2.8 e evidência em `evidencia\pos-fase-b\rl1-roll-label.md`. |
| PV próprio para combatente avulso | o modelo não guarda PV em `combatants` (corte 7); o desenho manda vincular a uma ficha. |
| Crônica montada no servidor | hoje é a tela lendo sessões + notas vinculadas; uma rota própria exigiria modelar texto/filtros. |
| Tema claro por usuário no servidor | o tema é preferência do dispositivo (ADR-0009); sincronizar exigiria rota e migração para um gosto local. |
| Impressão / PDF da ficha | não há botão no protótipo; gerar PDF exigiria biblioteca/serviço no servidor. |
| Compartilhar ficha por link | criaria token público de leitura de ficha (privacidade) e rota nova; declarado fora. |
| Upload além do retrato | anexos/imagens exigiriam storage, antivírus, limites e moderação; só o retrato (≤ 2 MiB) foi aprovado. |
| «Última linha usada» fixa no topo da ficha | só o resumo PV/CA/Iniciativa é sticky (A11/R-09); fixar mais linhas reduz a área útil em 360×800. |
| V/D automático por condição (ficha/tracker) | o servidor não cruza condição × rolagem; hoje as condições são pista textual e o controle é manual (ADR-0008/0014). |
| Campo `mode` explícito de vantagem/desvantagem | desnecessário para o resultado (os dois d20 e `kept` já são gravados); mudaria o contrato de `POST /rolls` (ADR-0014). |
| Veredito por CA no servidor (acerto/erro de ataque) | o servidor guarda só o total e o CD; veredito por CA é do cliente — exigiria alvo no payload e regra de ataque. |
| Exportar os binários dos retratos no JSON de campanha | o export v2 leva só a referência (`mime/size/sha256`); embutir arquivos mudaria o formato e o limite de 8 MiB. |
| Migrar os dados do volume Fly antigo (`/data/mestral.db`) para o banco novo | o deploy usa `/data/fase-b/` sem tocar no antigo; migrar exige decisão do dono e script próprio. |
| Gerenciar sessões ativas / dispositivos por usuário | não há tela nem rota; hoje a saída revoga a sessão e o reset derruba as antigas. |
| Splash nativo do SO no PWA instalado | o splash in-app (`ux\12`) é o aprovado; o nativo depende de manifest/ícones e do comportamento de cada SO (NV). |
| Tradução PT-BR do catálogo SRD (overlay i18n + glossário) | **catálogo completo traduzido (1.326/1.326 entradas, 14 categorias)**: fase 1 (condições 15/15), fase 1b (perícias 18, maestrias de arma 8, talentos 17, espécies 9 = 52), fase 2 (magias nv 0–3, 183/183), fase 3 (equipamentos 182/182), fase 4 (monstros CR ≤ 5, 251/251), fase 5c (monstros CR > 5, 90/90), fase 6 (magias nv 4–9, 156/156), fase 7 (itens mágicos A–L, 123/277) + fase 7b (M–Z, 154/154) e fase 8 (classes 12, subclasses 12, subespécies 24, antecedentes 4, traços 68 = 120) entregues = **1.326 entradas** no overlay `app/server/catalog/pt-BR/catalog.pt-BR.json`, todas com revisão independente (`revisao-fase1`…`revisao-fase8` em `app\docs\fase-b\traducao-srd\`; polimentos em `fixpt-a`…`fixpt-k`); **nenhum registro sem PT** — a prosa aninhada de `classes` (12) e `backgrounds` (4) (122 caminhos, 16.813 chars EN → 18.713 chars PT) foi traduzida no PT-23, nos paths abertos pelo FIX-I18N-PATHS (`regras.fase8b` do glossário); **no ar a release v18** (02/01/2027, commit `cf67f8e`) com as **1.326 entradas** (fases 1–8) — proposta em `app\docs\fase-b\traducao-srd\proposta.md`. |

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\relatorio.md` → relatório final da Fase B: entregas e commits, deploy, paridade/qualidade, testes reais, aberto/NV, decisões do dono, tabela dos 13 itens + novos.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\revisao-final.md` → gate final B6 (R2-01…R2-17) e confirmação de fidelidade visual.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md` · `seguranca.md` · `contrato-api.md` · `arquitetura.md` · `auth-v2\` · `traducao-srd\proposta.md` → matriz de paridade (Fase B + auth v2), achados S-*, contrato (88 rotas + WS), arquitetura, auth v2 e tradução.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\` → QA B4, correções BF/FF, revalidação e2e, GitHub, Fly e 111 PNG.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server` · `app\web` → código de produção e suítes (319 + 241 testes, medido em 01/01/2027).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md` → Gate 0, decisões ratificadas e 13 itens originais da Fase A.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\` → pacote UX aprovado (protótipo, critérios, revisão, morte, V/D, splash).
