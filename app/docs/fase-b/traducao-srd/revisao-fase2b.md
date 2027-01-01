# PT-6b · Re-review curto do FIX-PT-C/D — confirmação dos REV21-01…03

- **Card:** PT-6b (`t_d7802841`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase2b.md`) · **Data:** 2027-01-01.
- **Revisão de origem:** `revisao-fase2.md` (PT-6, `t_0b02058a`, commit `30fd786`) — **0 B · 1 A · 2 P**, REV21-01…03.
- **Objeto (2 commits):** `751af3c` (FIX-PT-D, glossário) e `f900f4d` (FIX-PT-C, spec 18). No `git log 30fd786..f900f4d` há commits de outros cards (`fa56fa9`, `dab1616`, `80f4ae2`, `9229808`) que não tocam `glossario.json`, `catalog.pt-BR.json` nem a spec 18.
- **HEAD revisado:** `f900f4decad5ebd30b0170d86e397d34d29b5bc` — «test(e2e): item sem traducao usa magia fora da fase 2 (REV21-01)»; pai `9229808`. FIX-PT-D = `751af3ca1b1a308295b03d8f85cdb9a10fcc727a`, pai `dab1616`. No fim da conferência o main avançou para `7691e94` («docs(review): revisao do RL (rotulo da rolagem)» — só `app\docs\fase-b\revisao-rl-roll-label.md`), fora deste recorte.
- **Método:** leitura de `revisao-fase2.md`, `evidencia\pos-fase-b\fixpt-c.md` e `fixpt-d.md`; `git show` dos 2 commits; **probe `node`** sobre `app\server\src\catalog.js` real; **script próprio** (Python stdlib) para recontar os 36 termos da fase 2 pelo método declarado e varrer siglas `[A-Z]{2,5}` no overlay PT; `sha256sum` próprio; execução real de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check`, `cd app\server && npm test` e `E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` (2 projetos). Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; sem push.

---

## 1 · Veredito: **APROVADO**

**3/3 corrigidos · 0 abertos · 0 bloqueadores · 0 atritos novos.**

- **REV21-01** fechado: spec 18 **12/12** nos 2 projetos; o «item sem tradução» virou **Wish** (`spells/wish`, nv 9) — probe confirma **sem `i18n`** e ausente do overlay (198 entradas, 183 `spells/*` nv 0–3); o bloco do **Fireball** foi feito (`:117-148`), com cartão PT, «Descrição (PT-BR)», «Nível superior (higher_level)» e EN em `details.cat-origem`.
- **REV21-02** fechado: os 5 números agora são **83 / 5 / 13 / 17 / 129** (`glossario.json:226, :231, :236, :241, :301`) e o método está declarado em `glossario.json:334-348` (`ocorrencias`); meu script reproduz **36/36** termos da fase 2.
- **REV21-03** fechado: 8 siglas registradas em `glossario.json:349-401` (`siglas`: CA, CD, PV, MOD, RES, XP, ND, BP); overlay **intocado** (`fac5ae12…`); varredura de tokens maiúsculos no texto PT do overlay = **só essas 8**.

Sem regressão: snapshot `20cab21f…` intacto, overlay `fac5ae12…` (137.762 bytes, 198 entradas) = `manifest.pt-BR.json:5`, lint **198/198**, validador **198/198**, servidor **32/32 arquivos · 235/235** em worktree limpo no `f900f4d`.

---

## 2 · Por achado — estado no HEAD `f900f4d`

| Achado | Estado | Correção (arquivo:linha no HEAD) | Prova |
|---|---|---|---|
| **REV21-01** · e2e `18` fixava Fireball «sem tradução» → 2/2 failed em `:100` | **CORRIGIDO** | `app\e2e\tests\18-pt2-traducao.spec.mjs:85-115` — teste «item sem tradução (Wish, magia nv 9 fora da fase 2)»: `buscar('wish')`, linha exata `.ms-lista__titulo` `/^Wish$/` (1º resultado; `searchCatalog` total 17), `titulo` = `Wish`, zero `.cat-nome-pt`, `mark.cat-realce` = `Wish`, `href` = `/c/<cid>/biblioteca/catalogo/spells/wish`; ficha: `h1` `Wish`, heading «Texto do SRD (inglês)» visível, **zero** `section.cat-pt`, `.cat-nome-pt-linha` e «Ver original em inglês», EN legível («Wish is the mightiest spell a mortal can cast.», não começa com `{`), `expectNoHorizontalOverflow`. **`:117-148`** — novo teste do Fireball (nv 3): `h1` `Fireball`, `section.cat-pt` visível, heading «Tradução de apoio», selo `.cat-selo-pt` = `PT-BR`, «Descrição (PT-BR)» com «Um feixe brilhante relampeja de você», «Nível superior (higher_level)» com «O dano aumenta em 1d6 para cada nível de espaço de magia acima de 3.», `details.cat-origem > summary` «Ver original em inglês» com «A bright streak flashes» que abre no clique | probe `node`: `getCatalogEntry('spells','wish').i18n` = **undefined** (chaves: index,url,name,level,…,description — sem `i18n`); `spells/wish` **ausente** do `catalog.pt-BR.json`; `getCatalogEntry('spells','fireball').i18n` = `{locale:'pt-BR', descricaoPt, campos:{higher_level}}` **sem `nomePt`**; busca `wish` → total 17, 1º `spells/wish`; **e2e 18: 12 passed (27,8 s)** (6 testes × 2 projetos, 0 retries; `PT2` `marcador {delta:15.9,h:44,display:"list-item"}`, `overflow 0`); `grep fireball\|«sem tradução»` em `app\e2e\tests`/`helpers` fora da spec 18 = **0**. `f900f4d` toca só a spec 18 (+49 −6) e `evidencia\pos-fase-b\fixpt-c.md` → `app\web`/`app\server` intocados |
| **REV21-02** · 5 `ocorrenciasSnapshot` só fechavam contando chaves JSON | **CORRIGIDO** | `app\server\catalog\pt-BR\glossario.json:226` 94→**83** (`Emanation`), `:231` 85→**5** (`Blindsight`), `:236` 32→**13** (`Truesight`), `:241` 257→**17** (`Darkvision`), `:301` 137→**129** (`spellcasting ability`) — as mesmas linhas do diagnóstico; método declarado em **`:334-348`** (`ocorrencias`: `metodo:"prosa"`, `camposExcluidos:[index,url,name,type]`, `caixa:"insensível"`, `limiteDePalavra:true`, `aplicaSe` 36 termos da fase 2, `recontadoEm:"2026-12-31"`) | script próprio (Python): valores string do snapshot sem `index/url/name/type`, case-insensitive, word-boundary → **36/36** termos da fase 2 batem (0 divergência); os 5 alvos = 83/5/13/17/129. `git diff 30fd786..f900f4d -- glossario.json` = **+73 −5**: só os 5 números + blocos novos no fim (linhas 1–333 intactas; 24 termos da fase 1 inalterados; `termos` segue **60**) |
| **REV21-03** · `MOD`/`RES`/`BP`/`XP`/`ND` em `find-steed` sem entrada no glossário | **CORRIGIDO** | `app\server\catalog\pt-BR\glossario.json:349-401` — `siglas` (`nota` + 8 `itens` com `sigla/en/pt/onde`): CA↔AC, CD↔DC, PV↔HP, MOD↔MOD (modificador), RES↔SAVE, XP↔XP, ND↔CR, BP↔PB. Decisão: registrar as siglas **sem** reescrever o `higher_level` de `find-steed` (`catalog.pt-BR.json:570` intocado). Frase da evidência corrigida em `evidencia\pos-fase-b\pt5-fase2.md:69` («siglas registradas em `glossario.json` → `siglas`…») | overlay sha `fac5ae12…` (137.762 bytes) **idêntico ao PT-6** e = `manifest.pt-BR.json:5`; probe do bloco: CA 1, CD 2, PV 1, MOD/RES/XP/ND/BP 1× cada; varredura própria de `[A-Z]{2,5}` no texto PT do overlay → `{CD:14, CA:8, PV:1, MOD:1, RES:1, ND:1, XP:1, BP:1}` — **8/8 registradas**, nenhuma sigla fora do glossário |

---

## 3 · Testes e medições — rodados de verdade (2027-01-01)

| Suíte | Comando | Resultado |
|---|---|---|
| Lint i18n (CLI) | `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 198/198 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** |
| Validador do overlay | `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 198 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **exit 0** |
| E2E `18-pt2-traducao` (2 projetos) | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs` | **12 passed (27,8 s)** — 6 testes × `desktop-1280x720` e `mobile-360x800`, 0 retries |
| Servidor — worktree compartilhado (HEAD `7691e94`) | `cd app\server && npm test` | 32 arquivos: **28 ok · 4 failed**; 235 testes: **226 ok · 9 failed** — todas em `migrations.test.js:40` («expected 16 to be 15» — `016-push.sql` não rastreado), `backup-restore.test.js`, `auth-security.test.js`, `correcoes-seguranca.test.js`: **WIP não commitado de outro card** no worktree (`app\server\migrations\016-push.sql`, `src\push.js`, `routes\push.route.js`, `src\config.js`, `src\app.js`, `package.json`). Nada de catalog/i18n falhou |
| Servidor — **worktree limpo em `f900f4d`** | `git worktree add --detach` + `node_modules` por junction; `catalog\` copiado (o checkout limpo no Windows veio com CRLF e quebrava o sha do snapshot) → `npm test` | **32/32 arquivos · 235/235** (10,2 s) |
| Hashes próprios | `sha256sum` | snapshot `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (1.966.533 bytes; = PT-6); overlay `fac5ae125f1d3c519b7a8a38e8b7bb976cee3f077e5eccf10924e207fc152083` (137.762 bytes, 198 entradas) = `manifest.pt-BR.json:5`; manifest `cbf4490c…`; glossario `227488f3…` (13.333 bytes, 402 linhas; = sha «depois» do FIX-PT-D) |
| Probe `catalog.js` | `node -e` | `wish` sem `i18n`; `fireball.i18n` = `{locale, descricaoPt, campos.higher_level}`, sem `nomePt`; `searchCatalog('wish')` total 17, 1º `spells/wish` `Wish`; `searchCatalog('fireball')` 1º `fireball`; overlay 198 entradas, `spells/wish` ausente, `spells/fireball` presente |
| Contagem (REV21-02) | script próprio (Python) | fase 2 **36/36** batem com o método declarado em `glossario.ocorrencias` |
| Siglas (REV21-03) | script próprio (Python) | tokens `[A-Z]{2,5}` no overlay PT = exatamente as 8 de `siglas.itens` |

---

## 4 · O que não verifiquei e observações

- **Suíte e2e completa:** não rodei; só a spec 18 (destino do FIX-PT-C), 12/12.
- **`cd app\web && npm test`:** **não rodado** — `app\web` não aparece em `751af3c` nem em `f900f4d`.
- **Recontagem dos 24 termos da fase 1:** não feita; `glossario.ocorrencias.aplicaSe` declara que mantêm a contagem bruta da proposta §5.1 — finding assumido do FIX-PT-D, fora do recorte de REV21-02.
- **`web\` do original:** não lido.
- **Worktree compartilhado × limpo:** o `npm test` no worktree atual dá **226/235** por causa de WIP não commitado de outro card (push/016 — `migrations.test.js` espera 15 arquivos e acha 16; `health` e backup com chaves novas). Em worktree limpo no `f900f4d` a suíte fecha **235/235** — nenhuma das 9 falhas é do FIX-PT-D/C. No checkout limpo em Windows foi preciso copiar `app\server\catalog\` (o `core.autocrlf` altera bytes do snapshot e o validador acusa `CATALOG_CORRUPT`).
- **HEAD observado:** durante a conferência o main avançou de `f900f4d` para `7691e94` (docs-only, 1 arquivo em `app\docs\fase-b\`); não toca nada deste recorte.

---

## 5 · HEAD, números e commits

- **HEAD revisado:** `f900f4decad5ebd30b0170d86e397d34d29b5bc`; commits do objeto: `751af3ca1b1a308295b03d8f85cdb9a10fcc727a` (FIX-PT-D) e `f900f4d` (FIX-PT-C). HEAD atual do main: `7691e94` (docs-only).
- **Números:** REV21 **3/3 corrigidos, 0 abertos**; e2e 18 **12/12** (2 projetos, 27,8 s); servidor **32/32 arquivos · 235/235** (worktree limpo `f900f4d`); lint **198/198**; validador **198/198**; overlay `fac5ae12…` (198, 137.762 bytes); snapshot `20cab21f…`; glossário `227488f3…` (60 termos, 36/36 fase 2, 8 siglas).
- **Commit desta revisão:** `docs(review): re-review do FIX-PT-C/D (fase 2)` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase2.md
 -> achados REV21-01 (:22-27), REV21-02 (:29-38), REV21-03 (:40-44), tabela :72-76
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-c.md
 -> FIX-PT-C (REV21-01): spec :85-115 Wish; :117-148 Fireball; testes :25-56
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fixpt-d.md
 -> FIX-PT-D (REV21-02/-03): método :17-63; siglas :65-89; testes :91-103
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :85-115 Wish «sem tradução»; :117-148 Fireball PT + higher_level; :16-83 Prone; :150-247 demais
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :13 consistência; :226,:231,:236,:241,:301 números (REV21-02); :334-348 ocorrencias; :349-401 siglas (REV21-03); 402 linhas
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :570 spells/find-steed higher_level (intocado); :820 spells/fireball (i18n fase 2)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5 sha fac5ae12…, 137762 bytes, 198 entradas, sourceSnapshotSha256 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog.js
 -> :341-416 searchCatalog; :418-428 getCatalogEntry
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt5-fase2.md
 -> :69 frase das siglas corrigida pelo FIX-PT-D
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\migrations\016-push.sql (não rastreado, WIP de outro card)
 -> causa das 9 falhas de servidor no worktree compartilhado (esperado 15 arquivos, achado 16)
```
