# Mestral RPG — reconstrução UI-driven (Fase B entregue e publicada)

**Estado atual:** **Fase B entregue e publicada** (2026-12-29). O app reconstruído em `app\` (`app\server` + `app\web`) está no ar em produção, com o repositório publicado e a `main` sincronizada. O relatório final está em [`gate-1\relatorio.md`](C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\relatorio.md). A Fase A (UX) e o Gate 0 (aprovado pelo dono, com o splash da marca do card S) estão preservados em `ux\`, `decisoes\`, `evidencia\` e `gate-0\`.

| Onde | Endereço |
|---|---|
| **Produção (Fly.io)** | **https://mestral-rpg.com.br** — app `mestral-rpg`, região `iad`, release `v3`, banco novo em `/data/fase-b/mestral.db` (schema `013-death-save-events.sql`); o DB antigo `/data/mestral.db` segue intacto |
| **Repositório (GitHub)** | **https://github.com/VoidMainUser/mestral-rpg-app** — público, branch `main` (HEAD local publicado) |
| **Relatório final da Fase B** | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\relatorio.md` |
| **Gate final (B6)** | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\revisao-final.md` |

- **O que é:** mesa online de D&D 5e 2024 (SRD 5.2.1) em pt-BR — mestre + jogadores, celular 360×800 primeiro e desktop 1280×720 — reconstruída **a partir da interface aprovada** na Fase A.
- **Regra da reconstrução:** o app original (`C:\Users\jonna\Documents\mestral-rpg-app`) foi lido **somente** no servidor / docs permitidos (inventário em `ux\00`), **somente leitura**; a interface atual do original (`web\`), designs anteriores e relatórios de terceiros **não** foram consultados.
- **Produção preserva o primeiro acesso:** `https://mestral-rpg.com.br` abre em `/primeiro-acesso` (`setupRequired: true`); a conta mestra é criada pelo dono.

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
npm test                    # server: 18 arquivos · 105/105 testes; web: 10 arquivos · 97/97 testes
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
npm run e2e                          # build + server efêmero + seed + specs (7 arquivos, 35 testes × 2 projetos) + teardown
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
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server` | Servidor de produção — Fastify 5 + SQLite WAL, migrações 001–013, 75 rotas HTTP + `/ws`, catálogo SRD, testes (105) |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web` | Interface de produção — React 19 + Vite 8 + PWA sem biblioteca, 36 rotas + 404, tema claro, splash, offline/outbox, testes (97) e `dist\` |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs` | Documentação da Fase B (`fase-b\`: arquitetura, contrato de API, modelo de dados, plano, paridade, segurança, implementação servidor/web, deploy) |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\` | Fase A — inventário, pesquisa, jornadas, arquitetura de informação, wireframes, design system, mockups, protótipo, critérios de aceite, revisão crítica, morte, V/D, splash |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\` | ADRs 0001–0015 (Fase A: 0001–0009; Fase B: 0010–0015) |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\` | Evidência da Fase A (`\`) e da Fase B (`fase-b\`: QA B4, correções BF/FF, GitHub, Fly, prints) |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\` | Relatório do Gate 0 (UX aprovada, 13 itens, decisões do dono) |
| `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\` | `revisao-final.md` (gate final B6) e `relatorio.md` (relatório final da Fase B) |
| `app\fly.toml` · `app\Dockerfile` · `app\.dockerignore` · `app\litestream.yml` | Configuração de deploy no Fly.io (o deploy roda de `app\`: `fly deploy --remote-only -a mestral-rpg`) |

---

## Documentação

| Documento | Para quem / o quê |
|---|---|
| [`docs/operacao/runbook.md`](./docs/operacao/runbook.md) | Operar em produção (Fly): deploy, rollback por imagem, volume/SQLite WAL, backup/restore, segredos (só nomes), logs/health, escala e incidente — tudo com `arquivo:linha` |
| [`docs/api/referencia.md`](./docs/api/referencia.md) | Referência de API do código real: 75 rotas HTTP + WS `/ws` (método, auth/papel, payload, resposta, erros) e divergências × `contrato-api.md` |
| [`app/README.md`](./app/README.md) | Guia de desenvolvimento: instalar, rodar server+web, variáveis, testes, e2e e build |
| [`docs/operacao/ci.md`](./docs/operacao/ci.md) | CI do GitHub Actions (jobs, reprodução local) e como ativar o deploy desligado |
| [`docs/auditoria-drift.md`](./docs/auditoria-drift.md) | Auditoria docs ↔ código (30/12/2026): drifts D1–D13 com evidência dos dois lados |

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

## Decisões do dono pendentes (pós-deploy)

1. **Criar a conta mestra de produção** em https://mestral-rpg.com.br/primeiro-acesso (preservado de propósito pelo deploy).
2. **Migrar ou não os dados antigos** de `/data/mestral.db` (schema 012) para `/data/fase-b/mestral.db` (schema 013) — decisão à parte, exige script próprio.
3. **Backup externo e alerta:** habilitar Litestream (`app\litestream.yml`, já apontando para o DB novo, desligado por padrão) / workflow de backup (`FLY_API_TOKEN` no GitHub) e o alerta `MestralOOM` no Grafana.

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
| Contrato de API (75 rotas HTTP + WS, payloads Zod, erros, audiência) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\contrato-api.md` |
| Modelo de dados (001–012 + migração 013, índices) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\modelo-dados.md` |
| Plano de implementação (B2–BFin, critérios de pronto) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\plano-implementacao.md` |
| Implementação do servidor | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\implementacao-servidor.md` |
| Implementação da interface web | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\implementacao-web.md` |
| Paridade de escopo (matriz inicial B1) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-escopo.md` |
| **Paridade final (23 linhas, pós-FF)** | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md` |
| Segurança (S-01…S-10, matriz das rotas + WS) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\seguranca.md` |
| Deploy Fly + GitHub (decisões e fatos) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\deploy-fly.md` |
| Evidência — QA B4 (falhas F1–F7) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\resumo-validacao.md` |
| Evidência — correções backend (BF) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\correcoes-backend.md` |
| Evidência — correções frontend (FF) e revalidação e2e | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\correcoes-frontend.md` · `evidencia\fase-b\pos-correcoes-frontend\` |
| Evidência — publicação no GitHub (BG) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\github-push.md` |
| Evidência — deploy e verificação em produção (BFly) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\fly-deploy.md` |
| Prints da Fase B (111 PNG) | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\` (`screenshots\` 62 + `pos-correcoes-frontend\` 48 + `retrato-ff.png`) |
| ADRs da Fase B | `C:\Users\jonna\Documents\mestral-rpg-ui-driven\decisoes\ADR-0010-arquitetura-fase-b.md` … `ADR-0015-deploy-github-fly.md` |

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

## Contagens resumidas (conferidas no disco em 2026-12-29)

| Item | Número |
|---|---|
| Abas primárias | 5 (Mesa · Ficha · Combate · Caderno · Biblioteca) |
| Rotas do app web | 36 rotas + 404 |
| Telas no protótipo | 36 rotas + 404 |
| Telas nos wireframes | 58 (× 2 viewports = 116 quadros) |
| Telas nos mockups | 25 (× 2 = 50 quadros) |
| ADRs | 15 (ADR-0001…ADR-0009 Fase A + ADR-0010…ADR-0015 Fase B) |
| Critérios de aceite | 106 (AC-001…AC-106) |
| API | 75 rotas HTTP + 1 WS (`/ws`) |
| Testes | **server 18 arquivos · 105/105** · **web 10 arquivos · 97/97** |
| Paridade final (23 linhas) | **OK 20 · PARCIAL 3 · FALHA 0 · SEM TESTE 0** |
| Achados B4 (F1–F7) | 7 → 7 resolvidos (BF/FF) |
| Achados B5 (S-01…S-10) | 10 → 10 resolvidos (BF/FF) |
| Achados B6 (R2-01…R2-17) | 17 → 17 resolvidos (BF/FF) |
| 13 itens do briefing no app reconstruído | **11 OK · 2 PARCIAL · 0 FALTA** (PARCIAL: convite-logado e reimport pela UI) |
| Itens novos (morte, V/D, tema claro, splash, convite-logado) | **4 OK · 1 PARCIAL** |
| Screenshots da Fase B | 111 PNG em `evidencia\fase-b\` |
| Commits | 32 até o BFly + o commit final deste README/relatório |

**Gate 0:** aprovado pelo dono (29/12/2026). **Fase B:** entregue e publicada — https://mestral-rpg.com.br · https://github.com/VoidMainUser/mestral-rpg-app. **Sem Fase C iniciada.**

---

## Propostas futuras (fora do escopo, não implementadas)

> Ideias registradas para o dono decidir um dia; **nada** abaixo está no app, no contrato da Fase B nem nos ADRs implementados. Fonte: `gate-0\relatorio.md` §4 e lacunas declaradas em `ux\11`/`ux\00`.

| Proposta | Por que (uma linha) |
|---|---|
| Mapa tático / tabuleiro | exigiria grade, tokens e movimento sincronizado — outro produto; a mesa hoje resolve na narração + Combate (ADR-0005). |
| Áudio / voz / vídeo | chamada de voz/vídeo exige infraestrutura de mídia (SFU/TURN) e moderação; a mesa usa o áudio da call externa. |
| Dado 3D | rolagem é 2D determinística no servidor (ADR-0015 do original); o 3D era decorativo e foi removido. |
| Push notifications (Web Push) | exige VAPID/serviço de push e consentimento; sem isso o feed/WS + badge já avisam quem está no app. |
| E-mail / SMTP | recuperação de senha e convites por e-mail exigem provedor, domínio e tratamento de bounces; hoje o reset é por código do mestre. |
| Multissistema (além de D&D 5e 2024) | dobra catálogo, ficha, regras e QA; o ADR-0014 do original mantém a costura `rulesets/` para o futuro. |
| Rótulo da rolagem («Furtividade») viajar para todos no evento | o evento `roll` não carrega `label`; exigiria campo novo (e migração) para um ganho cosmético no feed. |
| PV próprio para combatente avulso | o modelo não guarda PV em `combatants` (corte 7); o desenho manda vincular a uma ficha. |
| Sair da campanha pelo jogador | só o GM remove membro hoje; permitir saída exige decisão de posse de personagens e de histórico. |
| Redefinição da própria senha pelo GM (fluxo autenticado) | o reset só tem alvo `player`; trocar a própria senha exigiria rota/validação de senha atual. |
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
| Tradução PT-BR do catálogo SRD (overlay i18n + glossário) | descrições em português como apoio, com nomes canônicos e campos mecânicos em inglês; o snapshot do SRD fica intocado e a tradução entra como arquivo separado — proposta em `app\docs\fase-b\traducao-srd\proposta.md`. |

---

## SOURCES (navegação)

- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\relatorio.md` → relatório final da Fase B: entregas e commits, deploy, paridade/qualidade, testes reais, aberto/NV, decisões do dono, tabela dos 13 itens + novos.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-1\revisao-final.md` → gate final B6 (R2-01…R2-17) e confirmação de fidelidade visual.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\paridade-final.md` · `seguranca.md` · `contrato-api.md` · `arquitetura.md` → matriz de paridade, achados S-*, contrato (75 rotas + WS) e arquitetura.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\fase-b\` → QA B4, correções BF/FF, revalidação e2e, GitHub, Fly e 111 PNG.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server` · `app\web` → código de produção e suítes (105 + 97 testes).
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\gate-0\relatorio.md` → Gate 0, decisões ratificadas e 13 itens originais da Fase A.
- `C:\Users\jonna\Documents\mestral-rpg-ui-driven\ux\` → pacote UX aprovado (protótipo, critérios, revisão, morte, V/D, splash).
