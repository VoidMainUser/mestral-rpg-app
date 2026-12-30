# Suíte E2E versionada — Mestral RPG (Playwright)

> Card **P1** (pós-Fase B). Promove o harness descartável do B4 a suíte do
> projeto: reproduzível, com servidor efêmero, DB temporário e seed
> determinístico. **Não corrige código do app** — achados de fluxo vão para
> `evidencia/pos-fase-b/e2e-achados.md`.

## Como rodar

Pré-requisitos: **Node ≥ 22** e dependências da raiz já instaladas
(`cd app && npm install`).

```bash
cd C:/Users/jonna/Documents/mestral-rpg-ui-driven/app/e2e
npm install                 # @playwright/test (fixado em package.json)
npm run e2e:install         # baixa o Chromium (uma vez)
npm run e2e                 # config completa: build + server efêmero + seed + specs + teardown
```

Atalhos úteis:

```bash
npm run e2e -- --project=desktop-1280x720 tests/03-mesa.spec.mjs   # um spec, um viewport
npm run e2e -- --project=mobile-360x800 -g "sussurro"               # filtra por nome
npm run e2e:ui                                                     # modo interativo
E2E_SKIP_BUILD=1 npm run e2e                                       # reusa app/web/dist existente
```

### O que a infra faz (a cada corrida)

1. **Build** de `app/web` (`npm run build` na raiz de `app/`) — salvo com
   `E2E_SKIP_BUILD=1` quando um `dist/` fresco já existe.
2. Sobe `app/server` (`server/src/server.js`) com `NODE_ENV=production`,
   `HOST=127.0.0.1`, **porta efêmera** e **`DATA_DIR` temporário**
   (`os.tmpdir()/mestral-e2e-*`) — nunca toca o banco de desenvolvimento.
3. Faz **seed determinístico via API pública**: setup do GM
   (`gm@e2e.local`), campanha *Mesa E2E*, convite → aceite do jogador
   (`jogador@e2e.local`), visitante não-membro (`visitante@e2e.local`, via
   campanha temporária) e a ficha *Lira E2E* (template de 5 escolhas via
   `montarFichaTemplate` de `app/web/src/ficha/dados.js`).
4. Roda os specs nos dois projetos **`desktop-1280x720`** e
   **`mobile-360x800`** (viewport + touch), serializados (`workers: 1`)
   porque todos compartilham a mesma campanha semeada.
5. **Teardown**: encerra o servidor efêmero e remove o `DATA_DIR`.
   O `.e2e-state.json` (porta, PIDs, cookies de sessão de teste) fica em
   disco para depuração local — está no `.gitignore`, nunca commitar.

### Variáveis

| Variável | Efeito |
|---|---|
| `E2E_SKIP_BUILD=1` | Não reconstrói `app/web/dist` (usa o que existir). |
| `CI=1` | 1 retry por teste e reporter HTML além do `line`. |

> A `baseURL` **não** é variável de ambiente: a porta é efêmera e cada
> fixture lê `.e2e-state.json`. Não fixe porta no config.

## Specs (7 arquivos, 35 testes × 2 projetos)

| Arquivo | Cobre |
|---|---|
| `tests/01-acesso.spec.mjs` | Splash ≤1,2 s/1×/sessão + dispensa por Esc, login (senha errada legível), login por teclado (Tab/Enter), primeiro acesso já configurado, 404 com saída, troca de senha com atual errada. |
| `tests/02-convites.spec.mjs` | Gerar link (token 1×), prévia pública sem feed, revogar → inválido, aceite logado (`/join`), aceite com conta nova (`/accept` → Mesa). |
| `tests/03-mesa.spec.mjs` | Mensagem pública GM↔jogador, rolagem com CD (veredito), expressão inválida legível, sussurro só GM↔jogador, rolagem privada do GM, filtro + retomada. |
| `tests/04-ficha-vd.spec.mjs` | Template 5 escolhas → ficha jogável/editável, ficha semeada rola da folha, Vantagem `2d20kh1` com descartado, cancelar diálogo não rola, escrita alheia negada. |
| `tests/05-combate.spec.mjs` | Iniciar das fichas, condição do tracker, dano = PV → Caída, banner no turno do caído, **pular turno**, rolar pelo caído, 3×3, cura, encerrar; morte fora de combate; vazio sem fichas. |
| `tests/06-privacidade.spec.mjs` | Nota Só-mestre invisível ao jogador, Pública + handout no feed sem trecho privado, rota GM redireciona jogador, API 403/404 por papel, `privateNotes` nunca projetado. |
| `tests/07-biblioteca-tema-offline.spec.mjs` | Catálogo (busca + crédito CC BY + guardar), NPC/sessão, export v2 sem sussurros + import round-trip, tema claro persiste, Esc devolve foco, offline fila→reconexão 1×. |

## Como adicionar um spec

1. Crie `tests/NN-nome.spec.mjs` importando de `../helpers/fixtures.mjs`:
   ```js
   import { test, expect, dismissSplash } from '../helpers/fixtures.mjs'
   test('...', async ({ gmPage, playerPage, state }) => { ... })
   ```
2. Use as fixtures **`gmPage` / `playerPage` / `visitorPage`** (já com
   sessão e `baseURL` correta) ou **`page`** (anônima). `state` traz
   `baseURL, campaignId, characterId, gm/player/visitor` (cookies inclusos).
3. Prefira locators por **papel/rótulo visível** (`getByRole('button', { name: … })`,
   `getByLabel`, `getByText`) — comportamento, não implementação.
   Evite CSS frágil; `#invite-link` e `#splash` são os únicos IDs assumidos.
4. Contextos avulsos (`browser.newContext()`) **precisam** de
   `{ baseURL: state.baseURL, serviceWorkers: 'block' }`.
5. `page.reload()` na Mesa com WS aberto cai com `ERR_ABORTED` no Chromium
   atual: para “retomar”, navegue de novo (`goto`) ou abra página nova no
   mesmo contexto. Ver achados.
6. Rode no arquivo e nos dois projetos antes de commitar:
   `npm run e2e -- tests/NN-nome.spec.mjs`.

## Limites honestos

- SW/PWA de produção fica **bloqueado** nos contextos (`serviceWorkers: 'block'`)
  para a suíte ser determinística; o comportamento de fila offline é provado
  via CDP (`Network.emulateNetworkConditions` + outbox), não pelo SW.
- Iniciativa/rolagens são aleatórias no servidor: specs de turno avançam até
  o estado esperado em vez de assumirem posição.
- Prints/vídeos/traces de falha ficam em `test-results/` (ignorado pelo git).
