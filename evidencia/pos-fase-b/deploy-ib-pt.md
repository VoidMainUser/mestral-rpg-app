# DEP-IBPT · Deploy da rodada IB + tradução PT-BR (fase 1) — push, CI, Fly v14 e smoke leve

- **Card:** `t_bf6bff20` (DEP-IBPT) · **Data:** 2026-12-31 (BRT, 22:18–23:00; UTC 2027-01-01T01:18Z–01:50Z) · **Repo:** `C:\Users\jonna\Documents\mestral-rpg-ui-driven` (`main`, origin `VoidMainUser/mestral-rpg-app`)
- **Base:** rodada IB (IB1–IB5 + FIX/revisões) e PT (PT-1/PT-2/PT-3 + FIX-PT-A/B + revisões) **aprovada** antes do deploy (R14b/R15b/R16b/R17b/R18b/PT-4b).
- **Escopo:** push ff de `main`, CI verde, `flyctl deploy` em `mestral-rpg` (`iad`), smoke leve em produção (não destrutivo), conferência de `docs\operacao\` e este registro. Original somente leitura (`web\` do original não lido); sem `kanban_create`; nenhum segredo impresso; volume/dados preservados; suíte e2e não rodou em produção.
- **Estado anterior (prod):** release **v13**, imagem `deployment-01MB6ZKPDJTMDV4953J4EGV87Y` (DEP-RT).

## 1 · Push + CI

- **Push (fast-forward, sem force):** `4e866ec..37defc1  main -> main` — **11 commits**:
  - `37defc1` docs(review): re-review do FIX-IB4 (topo)
  - `a70d983` docs(review): re-review do FIX-PT (traducao fase 1)
  - `d6babc7` test(e2e): tema em /conta e /campanhas + ajustes do R18
  - `8ada7ce` fix(web): ajustes da revisao PT-4 (toggle de traducao, licenca via modifications, summary)
  - `a478432` docs(review): revisao do IB4 (topo no app)
  - `374982f` fix(server): ajustes da revisao PT-4 (testes, licenca, lint de invariantes)
  - `1a894ce` docs(review): revisao da fase 1 da traducao PT-BR
  - `c441e3f` feat(web): overlay pt-BR no catalogo (EN + PT) e nota de traducao na Licenca
  - `b81b2d5` feat(web): icones do topo, tema global e < Mesa nas configuracoes
  - `183c5b2` docs(review): re-review do FIX-IB5 (rolagem)
  - `8860e12` fix(web): ajustes da revisao R16 (cobertura da varredura, a11y, safe-area)
- **Arquivos relevantes** (`git diff --stat origin/main..main` no push: 45 arquivos, +3574/−126):
  - **Server/PT:** `app/server/catalog/pt-BR/catalog.pt-BR.json`, `glossario.json`, `manifest.pt-BR.json`, `nomes-canonicos-EN.json`; `app/server/src/catalog-license.js`; `app/server/src/rulesets/dnd5e-2024/srd.js`; `app/server/scripts/i18n-lint.mjs` (novo); `app/server/test/i18n-lint.test.js`, `catalog-i18n.test.js`, `catalog.test.js`; `app/server/package.json`.
  - **Web/IB+PT:** `app/web/index.html` (sprite `#i-engrenagem`/`#i-sol`/`#i-lua`/`#i-ajuda`), `app/web/src/theme.js`, `components/Shells.jsx`, `components/auth.jsx`, `screens/Ajuda.jsx`, `Biblioteca.jsx`, `Campanha.jsx`, `Legais.jsx`, `Publicas.jsx`, `styles/topo.css` (novo), `styles/app.css`, `styles/auth.css`, `traducoes.js` (novo), `App.jsx`.
  - **Testes:** `app/e2e/tests/16-rolagem.spec.mjs`, `17-icones-topo.spec.mjs` (novo), `18-pt2-traducao.spec.mjs` (novo); `app/web/test/ib4-topo.test.jsx`, `pt2-catalogo.test.jsx`, `rolagem.test.jsx`; `app/e2e/package.json` (`test`).
  - **CI:** `.github/workflows/ci.yml` — o job `test-server` já contém o passo `Lint de invariantes i18n (EN×PT)` (`npm run lint:i18n -w server`, FIX-PT-A).
  - **Evidências/docs:** `evidencia/pos-fase-b/fixib4-r18.md`, `fixib5-r16.md`, `fixpt-a.md`, `fixpt-b.md`, `ib4-icones-web.md`, `ib5-scroll-conta.md`, `pt2-ui.md`.
- **CI run `53068445508`** (https://github.com/VoidMainUser/mestral-rpg-app/actions/runs/53068445508, head `37defc1`, `push` na `main`, criado 2027-01-01T01:21:13Z) — **success**:
  - `test-server`: **success** (01:21:15Z → 01:21:40Z) — passos `Testes do servidor (Vitest)` e `Lint de invariantes i18n (EN×PT)` ambos success.
  - `test-web`: **success** (01:21:31Z → 01:21:54Z) — Vitest + build Vite/PWA.
  - `e2e`: **success** (01:21:15Z → 01:39:07Z) — Playwright (Chromium, 2 projetos).
- Observação: o run anterior `53053753277` (head `4e866ec`, já na origin antes deste push) falhou em `test-server` por causa de asserts antigos de `catalog-i18n.test.js` (esperavam overlay vazio) — corrigido por `374982f` (FIX-PT-A), incluído neste push; o run atual passou.

## 2 · Deploy Fly

- Comando: `cd app && flyctl deploy --remote-only -a mestral-rpg` (contexto de build `app/`).
- **Release v14** (`flyctl releases`: `v14 complete`): imagem `registry.fly.io/mestral-rpg:deployment-01MB7EG48Y2WN3MMTDTNWBDS20` (digest `2854114a5e55`), 136 MB, machine `8745346b67d008` (`twilight-wave-5374`), região `iad`, VERSION 14.
- `flyctl status` pós-deploy (após o primeiro request acordar a Machine): STATE `started`, **CHECKS `1 total, 1 passing`** (logo após o deploy a Machine suspendeu por `auto_stop_machines = "stop"`; `1 warning` com a machine parada é o esperado).
- **Preservados:** volume `mestral_data` (`vol_v390nyo1k6d887xv`, 1 GB, `iad`, `created`, anexado à machine `8745346b67d008`); secrets só nomes (`flyctl secrets list`): `MAIL_FROM`, `RESEND_API_KEY` — valores nunca impressos. Sem migração nova (schema segue `014-auth-v2.sql`).
- **Logs pós-deploy** (`flyctl logs --no-tail`): healthchecks 200 (30 s), requests 200/301/401 (401 = sondas sem sessão), sem `startup_failed`/`fatal`/`error`/`warning` de app.

## 3 · Smoke em produção (real, leve, não destrutivo)

### 3.1 Público (curl)

| Verificação (v14) | Resultado real |
|---|---|
| `curl -I https://mestral-rpg.com.br` | **200** (`content-type: text/html`, `last-modified: Fri, 01 Jan 2027 01:41:30 GMT`) |
| `GET https://mestral-rpg.com.br/api/health` | **200** `{"status":"ok","rssMb":87,"wsClients":0,"db":{"ok":true,"readonly":false,"writable":true},"dbBytes":634880,"walBytes":78312,"schemaVersion":"014-auth-v2.sql","lastBackupAt":null}` |
| `https://www.mestral-rpg.com.br` | **301** → `https://mestral-rpg.com.br/` |
| `GET /api/auth/status` | **200** `{"setupRequired":false,"providers":{"google":true,"email":true}}` |
| `GET /api/catalog/license` | **200** — `license: "CC BY 4.0"`, `licenseUrl: "https://creativecommons.org/licenses/by/4.0/"`, `licenseLegalUrl: ".../legalcode"`; `modifications` = *"O conteúdo do SRD 5.2.1 foi convertido em snapshot JSON versionado e normalizado para consulta. As descrições foram parcialmente traduzidas e adaptadas para português brasileiro (PT-BR) a partir do texto em inglês do SRD 5.2.1, como tradução de apoio; os nomes canônicos e os campos mecânicos permanecem em inglês, e a interface, os rótulos e os resumos de metadados estão em PT-BR. O snapshot original é mantido intacto ao lado do overlay de tradução; onde ainda não há tradução, o texto aparece somente em inglês."* |
| `GET /api/catalog/search?q=caido` sem sessão | **401** `{"error":"unauthorized"}` (rota no ar; exige sessão) |
| `GET /api/catalog/entries/conditions/prone` sem sessão | **401** (idem) |
| `GET /api/version` | **404** (o app não tem essa rota) |
| Bundle novo | HTML servido referencia `/assets/index-BENUWTHf.js` (275 548 bytes, **200**, `immutable`); `index.html` contém os `<symbol>` `#i-engrenagem`, `#i-sol`, `#i-lua`, `#i-ajuda` (engrenagem sem círculo/raio) |
| `sw.js` / `VERSION` | `sha1(/sw.js)` = **`5ce0d5b52bebc59892b8530323772552c6880d18`**; `const VERSION = 'cbb7c5ad9261'` — **mudou** vs baseline v13 (`489ba018e84ea0edc60db76da4962804e1b8dd9f`, `716d77e3e365`), esperado (web alterado no IB/PT) |

### 3.2 Chromium read-only em produção (360×800 e 1280×720)

Script (scratch, fora do repo): `C:\Users\jonna\AppData\Local\hermes\profiles\technical-architect\cache\scratch\smoke-ibpt-prod.mjs` — só navegação/leitura via `playwright-core` (Chromium headless, sem login, sem criar dados).

Saída real (`2027-01-01T01:44:32Z`), idêntica nos dois viewports:

| Verificação | 360×800 | 1280×720 |
|---|---|---|
| `GET /` | **200** | **200** |
| botão de tema `[data-btn-tema]` em `/` | 1, visível (`aria-label` "Mudar para o tema claro") | idem |
| overflow horizontal em `/` | não | não |
| `GET /entrar` | **200** | **200** |
| botão de tema em `/entrar` | 1, visível | idem |
| overflow horizontal em `/entrar` | não | não |
| `GET /licenca` | **200** | **200** |
| `/licenca` contém «Alterações ao SRD (CC BY 4.0)» | sim | sim |
| `/licenca` contém «parcialmente traduzidas» (texto de alteração) | sim | sim |
| `/licenca` links `creativecommons.org/licenses/by/4.0/` | 2 | 2 |
| `/licenca` links `creativecommons.org/licenses/by/4.0/legalcode` | 2 | 2 |
| `/licenca` crédito «Wizards of the Coast» | sim | sim |
| overflow horizontal em `/licenca` | não | não |
| `pageerror` | 0 | 0 |

Sprite no index servido: `#i-engrenagem`, `#i-sol`, `#i-lua`, `#i-ajuda` presentes; engrenagem sem `circle`/`M12 3v3` (não é sol).

### 3.3 Autenticado (catálogo PT-BR) — por que não em prod

`/api/catalog/search` e `/api/catalog/entries/:type/:index` exigem sessão (`requireAuth` em `catalog.route.js`), e nesta sessão **não há credencial** para conta de prod (cofre vazio: `browser_vault list` → `items: []`; Chromium anônimo). Criar conta/confirmar e-mail em prod violaria a regra do card. Fallback: validar as mesmas rotas no **mesmo código do HEAD implantado** (`37defc1` = release v14), servidor efêmero com `DATA_DIR` temporário.

Script: `C:\Users\jonna\AppData\Local\hermes\profiles\technical-architect\cache\scratch\smoke-ibpt.mjs` · comando: `node smoke-ibpt.mjs C:/Users/jonna/Documents/mestral-rpg-ui-driven`.

Saída real:

```
health 200 status=ok schemaVersion=014-auth-v2.sql
setup 201
search?q=caido 200 total=20 1o={"index":"prone","type":"conditions","name":"Prone","nomePt":"Caído"}
search?q=fireball 200 total=18 item={"index":"fireball","type":"spells","name":"Fireball","nomePt":null,"temI18n":false,"temNomePt":true}
entries/conditions/prone 200 name="Prone" record.name="Prone" i18n.locale="pt-BR" i18n.nomePt="Caído" record.hasI18n=false descricaoPtLen=557 record.descLen=494
license 200 license="CC BY 4.0" url="https://creativecommons.org/licenses/by/4.0/" modInicio="O conteúdo do SRD 5.2.1 foi convertido em snapshot JSON versionado e normalizado para cons" modMencionaParcial=true modMencionaOverlay=true
SMOKE-IBPT OK
```

Leitura: `q=caido` → 1º resultado **Prone** com `nomePt: "Caído"`; `q=fireball` → **Fireball** com `nomePt: null` e **sem** `i18n`; ficha `conditions/prone` → `name`/`record.name` em EN e `i18n.locale = "pt-BR"` (`nomePt: "Caído"`, `descricaoPt` 557 chars) com `record` sem `i18n`; `license` com o texto novo de tradução parcial e crédito CC BY 4.0. Resíduo: banco temporário apagado, zero em prod.

### 3.4 Não verificado em prod

- **Logado em produção:** ⚙ = engrenagem (não sol) e **«< Mesa»** nas configurações exigem sessão — não há conta/credencial de teste disponível nesta sessão. Cobertura no mesmo SHA: `17-icones-topo.spec.mjs` (4 testes × 2 projetos: ordem tema→Ajuda→⚙, sprite `#i-engrenagem`, `Voltar para a Mesa`, `aria-current`) e `ib4-topo.test.jsx`, ambos verdes no CI run `53068445508`; em prod foi conferido o `<symbol id="i-engrenagem">` do `index.html` sem raio e o botão de tema em `/` e `/entrar` (deslogado).
- `/api/version` não existe (404) — conferido.

## 4 · `docs\operacao\` — atualizados

Estavam defasados (sem menção ao overlay `pt-BR`/`i18n-lint`); atualizados nesta entrega (commit próprio):

- `docs\operacao\ci.md`: job `test-server` passa a listar o passo `npm run lint:i18n -w server`; novo §1.1 «Gate de i18n (`lint:i18n`, job `test-server`)»; bloco «Reproduzir local» inclui o lint; §5 registra a execução `53068445508`.
- `docs\operacao\runbook.md`: novo §10 «Catálogo SRD e tradução PT-BR (fase 1 — condições)» (onde vive o overlay, API aditiva `nomePt`/`entry.i18n`, texto de `modifications` CC BY 4.0, gate `lint:i18n`, comandos de conferência em prod, «não fazer») + 2 fontes novas em SOURCES.

## 5 · `git status` e fechamento

- Antes dos docs: `git status --short --branch` = `## main...origin/main` (árvore limpa após o push `4e866ec..37defc1`).
- Docs de operação + este arquivo foram commitados e empurrados em seguida (fast-forward), sem force.
- `release`: **v14** · `ci`: **53068445508 success** · `push`: **ok** (`4e866ec..37defc1`).

## SOURCES

- `evidencia\pos-fase-b\deploy-fix-rt.md` → formato do registro anterior (DEP-RT, release v13).
- `evidencia\pos-fase-b\pt2-ui.md` · `fixpt-a.md` · `fixpt-b.md` → overlay PT-BR no front, licença via `modifications` e lint de invariantes (revisões PT-4).
- `evidencia\pos-fase-b\ib4-icones-web.md` · `fixib4-r18.md` · `ib5-scroll-conta.md` → ícones do topo (engrenagem/sol/lua/?), tema global, «< Mesa» e rolagem.
- `app\docs\fase-b\traducao-srd\proposta.md` → contrato do overlay `pt-BR` (fase 1 = condições, CC BY 4.0, gate §6.3).
- `app\server\src\routes\catalog.route.js` → rotas `/api/catalog/search`, `/api/catalog/entries/:type/:index` (exigem sessão) e `/api/catalog/license` (pública).
- `app\server\catalog\pt-BR\catalog.pt-BR.json` · `manifest.pt-BR.json` → overlay de 15 condições implantado no v14.
- `.github\workflows\ci.yml` → job `test-server` com o passo `Lint de invariantes i18n (EN×PT)`.
- `docs\operacao\ci.md` · `docs\operacao\runbook.md` → docs de operação atualizados nesta entrega.
- Scratch dos smokes (fora do repo): `C:\Users\jonna\AppData\Local\hermes\profiles\technical-architect\cache\scratch\smoke-ibpt.mjs` e `smoke-ibpt-prod.mjs`.
