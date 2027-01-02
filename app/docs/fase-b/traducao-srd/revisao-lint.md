# R-LINT · Verificação curta do FIX-LINT — REV40-02 (`i18n-lint` lê o array `desc` dos itens mágicos)

- **Card:** R-LINT (`t_98281c1a`; DESTINO `app\docs\fase-b\traducao-srd\revisao-lint.md`) · **Data:** 2027-01-01.
- **HEAD revisado:** `fd38058bbb50d3e8b2ef614be2fc8219176c54ea` — «fix(scripts): i18n-lint le desc array (magic-items) — REV40-02» (**FIX-LINT**), pai `b741110` («docs(review): verificacao do FIX-PT-J (fase 7b)»). `git status --short` vazio no início e no fim.
- **Objeto (1 commit, `git show --numstat fd38058`):** `app\server\scripts\i18n-lint.mjs` **123/30** · `app\server\test\i18n-lint.test.js` **168/1** · `evidencia\pos-fase-b\fix-lint.md` **66/0** — 3 arquivos. **Zero** em `app\server\catalog\**`, `app\server\src\**`, `app\web\**`, `app\e2e\**`, `.github\**` e no `web\` do original.
- **Método:** leitura de `evidencia\pos-fase-b\fix-lint.md`, `git show fd38058` (código e testes) e de `revisao-fase7.md` §2 REV40-02; script próprio em `node` (scratch): **16 sondas** (+ 1 fixture de 1 linha do teste) rodadas contra o HEAD e contra um export limpo do pai (`git archive 46a21e4` → `old/app/server`) — o mesmo probe nos dois lados; medição de cobertura (756 `descricaoPt`: comparadas × cegas), paridade de linhas, conferência **independente** dos invariantes nos 756 (2.567 linhas), contagens `Shield`/«Escudo»/`Cure Wounds`; execução real de `node scripts\i18n-lint.mjs`, `node scripts\catalog-ptbr.mjs --check`, `cd app\server && npm test` e `npx vitest run test\i18n-lint.test.js`. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; sem push; sem `kanban_block`.

---

## 1 · Veredito: **APROVADO**

**REV40-02 — CORRIGIDO · 0 violações novas reais · 2 observações de evidência (OBS-1/2) + 2 cosméticas de código (OBS-3/4), nenhuma de produto.**

O `fd38058` fecha a lacuna do REV40-02 sem afrouxar invariante nenhum e sem efeito colateral: `recordDescriptionEN` passou a ler `description` **ou** `desc` (`i18n-lint.mjs:86-93`); `descricaoPt` agora é comparada **linha a linha** com o EN (`checkDescriptionLines`, `:194-217`, chamada em `:257-275`); os 2 falsos positivos que apareceram ao ligar o `desc` foram resolvidos por regra genérica (`nomePtAprovado` no corpo → `:139-148`; nome mais longo do snapshot não conta como canônico → `:113-137`). Medido no HEAD: **756/756** entradas com `descricaoPt` agora têm EN e passam (**0 violações**; antes 479 comparadas e **277 cegas**, todas de `magic-items`); **2.567 linhas** conferidas; **0 divergência** de linhas (756 = 756). Os probes do card dão o antes → depois esperado: `magic-items/armor` adulterado **0 → 1 (`linhas_divergentes`)**; `spells/fireball` adulterado **4 → 5** (as mesmas 4 + `linhas_divergentes`, nenhum invariante sumiu); catálogo real **1206/1206, 0 violações**. `node scripts\i18n-lint.mjs` exit 0 · `node scripts\catalog-ptbr.mjs --check` exit 0 · `npm test` **35/35 arquivos · 333/333** · `i18n-lint.test.js` **18/18** (10 antigos + 8 novos).

| Achado | Estado | `arquivo:linha` (HEAD) |
|---|---|---|
| **REV40-02** — lint não lia `desc` (array) de `magic-items`: 277 entradas fora da comparação EN×PT | **CORRIGIDO** | `app\server\scripts\i18n-lint.mjs:86-93` (`recordDescriptionEN`), `:113-137` (`canonicalNameRules`, `maskLongerNames`), `:139-148` (`checkEnCanonical`), `:152-189` (`checkTextHygiene`, `checkInvariants`, `checkProsePair`), `:194-217` (`checkDescriptionLines`), `:257-275` (uso no `descricaoPt`); testes `app\server\test\i18n-lint.test.js:279-392`; evidência `evidencia\pos-fase-b\fix-lint.md:1-66`; CI `ci.yml:67-68` (já rodava `lint:i18n`, sem mudança) |

**Violações novas reais: 0** (catálogo real 1206/1206 e conferência independente 756/2.567 linhas — §3). Nada no overlay foi alterado pelo commit (0 arquivo em `catalog\pt-BR\`).

---

## 2 · REV40-02 — CORRIGIDO (`i18n-lint.mjs:86-93`, `:194-217`, `:257-275`)

**Antes (pai `46a21e4`, `i18n-lint.mjs:78-85`):** `recordDescriptionEN` lia só `record.description`; `magic-items` tem **`desc`** (array de strings) e **0** `description` → EN vazio → `checkProsePair` só via `texto_vazio`/placeholder/termo proibido. **Depois (`fd38058`):** lê `description` e, se ausente, `desc` (string ou array de strings, unidas por `\n`); havendo prosa EN, `descricaoPt` passa por `checkDescriptionLines` — número de linhas EN = PT (`linhas_divergentes` quando difere, e aí os invariantes voltam a rodar no texto inteiro) e, batendo, os mesmos invariantes (dados, números, nomes canônicos) **por linha** (`descricaoPt[i]`); `termosProibidosNoPt`/placeholder seguem no texto inteiro (`checkTextHygiene`). `lintOverlayInvariants` mantém assinatura e retorno `{ ok, checked, violations }`.

**Probe — mesmo código de sonda contra o pai (export `git archive 46a21e4`) e contra o HEAD (execução real, `node`):**

| Sonda (entrada adulterada) | ANTES (`46a21e4`) | DEPOIS (`fd38058`) |
|---|---|---|
| `magic-items/armor` → `{descricaoPt: 'Texto sem número nenhum; e sem Armor Class'}` (probe do PT-18) | `ok:true`, **0** | `ok:false`, **1** — `linhas_divergentes`: `descricaoPt: linhas EN=2 PT=1` |
| `magic-items/armor` com o PT real | `ok:true`, 0 | `ok:true`, 0 |
| `magic-items/armor` com 1 linha extra no PT | `ok:true`, 0 | `ok:false`, 1 — `linhas_divergentes` (`EN=2 PT=3`) |
| `magic-items/armor-1` sem o `+1` | `ok:true`, 0 | `ok:false`, **1** — `numero_ausente` `descricaoPt[2]: numero «1» EN=1 PT=0` |
| `magic-items/staff-of-healing` (`1d6 + 4`→`quatro`, `1d20`→`vinte`) | `ok:true`, 0 | `ok:false`, **6** — `dado_ausente` «1d6», «1d20» + `numero_ausente` «1» (EN=3 PT=1), «6», «4», «20» (todas `descricaoPt[8]`) |
| `magic-items/shield` com o PT real («Escudo») | `ok:true` (cego) | `ok:true` (comparado: `Shield` EN=4 = 4 «Escudo»; 2=2 linhas) |
| `magic-items/shield` PT trocando «Escudo»→«Broquel» | `ok:true`, 0 | `ok:false`, **2** — `nome_canonico_ausente` `descricaoPt[1]: «Shield» EN=1 PT=0` e `descricaoPt[2]: «Shield» EN=3 PT=0` |
| `magic-items/staff-of-healing` sem o `Cure Wounds` isolado da tabela | `ok:true`, 0 | `ok:false`, **1** — `nome_canonico_ausente` `descricaoPt[5]: «Cure Wounds» EN=1 PT=0` |
| `spells/fireball` → `{descricaoPt: 'Você arremessa uma bola de fogo que causa dano em uma esfera.'}` (probe do PT-18) | `ok:false`, **4** (`dado` 8d6; números 20, 8, 6) | `ok:false`, **5** = as **mesmas 4** + `linhas_divergentes` (`EN=2 PT=1`) |
| `spells/fireball` → 1 linha com «6» | `ok:false`, 3 | `ok:false`, **4** = as 3 + `linhas_divergentes` |
| `spells/fireball` PT real | `ok:true`, 0 | `ok:true`, 0 |
| `spells/fireball` PT real trocando `8d6`→`oito` | `ok:false`, 3 | `ok:false`, 3 (detalhe agora por linha: `descricaoPt[1]`) |
| `conditions/blinded` PT real | `ok:true`, 0 | `ok:true`, 0 |
| **Catálogo real inteiro (1.206)** | `ok:true`, **0** violações | `ok:true`, **0** violações em **1206/1206** |

*(O probe `spells/fireball` com a fixture de 1 linha do teste dá 4 nos dois lados — a fixture tem EN de 1 linha; no snapshot real a magia tem 2 linhas, que é o «5» acima. As 4 do teste: `dado_ausente` 8d6, `numero_ausente` 8 e 20, `nome_canonico_ausente` Fireball.)*

**Os 2 falsos positivos que o `desc` expos, reconferidos por script próprio no HEAD (756 entradas com `descricaoPt`):**

- **Comparação ingênua (sem `nomePtAprovado` no corpo nem máscara de nome mais longo) → 12 `nome_canonico_ausente`**, exatamente os 12 de `fix-lint.md:33`: **11** de `Shield` (itens que traduzem «Escudo») + **1** de `Cure Wounds` em `staff-of-healing` (`Mass Cure Wounds` → «Curar Ferimentos em Massa»; EN=2 PT=1).
- **`Shield` no 277:** EN=**39** em **12** itens → PT **38 «Escudo»** (11 itens) + 1 `Shield` (`magic-items/cube-of-force`, `descricaoPt[8] = | Shield | 1 |` — nome de magia preservado na tabela). Nos 756 entradas com prosa: EN=42, PT «Shield» 4 + «Escudo» 41 (os 3 de `equipment/amulet|emblem|reliquary` dizem «Escudo (Shield)»).
- **`Cure Wounds` no 277:** EN=**4** (`dragon-orb` 1, `necklace-of-prayer-beads` 1, `staff-of-healing` 2 — 1 isolado + 1 dentro de «Mass Cure Wounds»); PT exato **3**; com `maskLongerNames` o EN isolado = 3 = PT 3.
- `nomePtAprovado` só tem `Shield: "Escudo"` (`nomes-canonicos-EN.json`, 10 `nomes`); a regra é genérica (derivada da lista e dos `name` do snapshot), não exceção por id. Sem aprovação → continua `nome_canonico_ausente` (teste `i18n-lint.test.js:351-369`).

---

## 3 · Cobertura e paridade — medido por script próprio (HEAD)

| Medida (756 entradas com `descricaoPt` em 1.206) | `46a21e4` | `fd38058` |
|---|---|---|
| comparadas com EN não vazio | 479 | **756** |
| **cegas** (EN vazio) | **277** (100 % `magic-items`) | **0** |
| `magic-items` cegos (de 277) | 277 | **0** |
| `magic-items` com `desc` array / `description` / `desc` string | 277 / 0 / 0 | idem |
| `descricaoPt` multilinha (check por linha) | — (texto inteiro) | 547 (2.358 linhas) + 209 de 1 linha = **2.567 linhas** |
| paridade de linhas EN=PT | — | **756 iguais · 0 divergentes** |
| `figurine-of-wondrous-power` | — | 15 elementos `desc` → 31 linhas EN = 31 PT |

**Conferência independente dos invariantes** (script próprio, fora do lint: multiconjunto de dados `\d+d\d+(kh|kl)?\d*` e de números `\d+` EN ⊆ PT por linha; os 10 nomes canônicos com a máscara de nome mais longo e o `nomePtAprovado`; termos proibidos por `\b`): **756 entradas · 2.567 linhas · 0 problema**. Bate com o `invariantes ok: 1206/1206` do CLI → **0 violação real nova** nos 277 (e 0 nas 479 que já eram comparadas, agora linha a linha — todas com paridade de linhas).

---

## 4 · Testes e comandos — rodados de verdade (esta máquina, 2027-01-01)

| Suíte / comando | Resultado |
|---|---|
| `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 1206/1206 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** |
| `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1206 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (+ a lista informativa dos 1.206 ids) — **exit 0** |
| `cd app\server && npm test` | **35/35 arquivos · 333/333 testes** (10,4 s) — igual ao número declarado na evidência |
| `cd app\server && npx vitest run test\i18n-lint.test.js` | **18/18** (10 antigos + 8 do bloco `REV40-02`, `:279-392`) |
| `git show --numstat fd38058` | `i18n-lint.mjs` 123/30 · `i18n-lint.test.js` 168/1 · `evidencia\pos-fase-b\fix-lint.md` 66/0 — 3 arquivos, 0 em `catalog`/`src`/`web`/`e2e`/`.github` |
| Diff dos testes (`git show fd38058 -- test/i18n-lint.test.js`) | **1 única linha removida** (a const `CANONICAL`, que ganhou `Shield`/`Cure Wounds` e `nomePtAprovado: { Shield: 'Escudo' }`) — 0 asserção removida ou afrouxada; `SNAPSHOT` ganhou `spells/mass-cure-wounds` e `magic-items` (`armor`, `armor-1`, `shield`, `staff-of-healing`) em `desc` array |
| Sondas próprias (16 + fixture, antes × depois) | §2 — todos os esperados (`armor` 0→1; `fireball` 4→5; fixture `fireball` 4 = 4 nas mesmas 4 violações; real 0→0) |
| Cobertura/paridade/invariantes independentes | §3 — 756/756, 0 cegas, 0 divergente, 0 problema em 2.567 linhas |
| `ci.yml:67-68` | `npm run lint:i18n -w server` já no job `test-server` — nada a mudar (conferido, não executado) |

---

## 5 · Observações e o que não verifiquei

- **OBS-1 (evidência, `fix-lint.md:14`):** «11 itens mágicos citam `Shield` no EN … (29 EN = 29 «Escudo»)» — nos 277 são **12 itens** e **39 ocorrências EN**: 11 itens traduzem → «Escudo» (**38 EN = 38 «Escudo»**) e `magic-items/cube-of-force` mantém `| Shield | 1 |` (`descricaoPt[8]`; 1 EN = 1 PT). O «29» é o total dos 8 itens de escudo do recorte M–Z (REV41-08: `shield`, `shield-1..3`, `sentinel-shield`, `shield-of-missile-attraction`, `shield-of-the-cavalier`, `spellguard-shield` = 4+3+3+3+3+4+7+2). As **11 violações falsas** que a evidência afirma estão certas (meu naïve = 11 `Shield` + 1 `Cure Wounds` = 12, igual a `fix-lint.md:33`) — só a contagem entre parênteses está trocada e falta o `cube-of-force` na lista. Correção mínima (doc): «12 itens (39 EN): 11 → 38 «Escudo» + `cube-of-force` `| Shield | 1 |` mantido».
- **OBS-2 (evidência, `fix-lint.md:15`):** «`Cure Wounds` isolado continua obrigatório (2 EN = 2 PT: `necklace-of-prayer-beads` + `staff-of-healing`)» — no 277 são **3 EN = 3 PT** isolados (`dragon-orb`, `necklace-of-prayer-beads`, `staff-of-healing`) + **1 EN** dentro de «Mass Cure Wounds» (`staff-of-healing`) = 4 EN, PT exato 3. O `EN=2 PT=1` do `staff-of-healing` na comparação ingênua está certo. Correção mínima (doc): «3 EN = 3 PT (… `dragon-orb` …) + 1 dentro de «Mass Cure Wounds»».
- **OBS-3 (código, cosmético):** `countOccurrences` é **caixa exata** (sem flag `i`) — e o `nomePtAprovado` («Escudo») também: PT com «escudo» minúsculo onde o EN tem `Shield` acusa `nome_canonico_ausente` (sonda: 2 violações em `magic-items/shield`; antes invisível porque cego). No catálogo real **0 caso** (38 «Escudo», 0 «escudo» nos 277; glossário `fase3`/`fase7` fixa o termo `Shield` → «Escudo»). É a mesma convenção de sempre para o nome canônico (sempre caixa exata); só vale saber que uma prosa futura em minúscula acusa.
- **OBS-4 (código, cosmético):** o ramo `enText === ''` (`i18n-lint.mjs:260-263`) chama `checkInvariants` com EN vazio — é **no-op** (dados/números vazios; `checkEnCanonical` sai em `enCount === 0`); o comentário «só os invariantes que não dependem do EN se aplicam» descreve algo que não existe ali. Comportamento idêntico ao de antes (`checkProsePair` com `enText: ''`). Não há teste para `desc` como **string** (`:89`, o código aceita) nem para esse ramo — ramo novo sem exercício, sem defeito observável.
- **Nota (testes):** o teste novo `i18n-lint.test.js:289-295` repete o `expect(result.checked).toBe(1206)` do teste antigo `:112-115` — as duas fixações terão de ser atualizadas juntas quando entrar conteúdo novo (mesma prática já existente).
- **O que ficou fora:** `app\web` (391) e e2e não foram rodados (o commit não toca `app\web`/`app\e2e`); `web\` do original não lido; UI/navegador não abertos; CI remoto não disparado (só conferido `ci.yml:67-68`). Não refiz amostra editorial nem auditoria de conteúdo dos 277 — o card é a verificação do lint (o conteúdo já foi revisado no PT-18/PT-19/PT-20); os invariantes automáticos dão 0 no catálogo real e na minha conferência independente.
- **Fora do escopo, inalterado:** `evidencia\pos-fase-b\fix-lint.md:14-15` (OBS-1/2); nada no overlay, snapshot, glossário, `src`, `web`, `e2e` foi tocado por `fd38058`.

---

## 6 · HEAD, números e commit

- **HEAD:** `fd38058bbb50d3e8b2ef614be2fc8219176c54ea` — «fix(scripts): i18n-lint le desc array (magic-items) — REV40-02» (pai `b741110`); `git status --short` vazio no início e no fim.
- **Números:** **REV40-02 CORRIGIDO · 0 violações novas reais · 0 abertos** · commit `fd38058` 3 arquivos (script 123/30, teste 168/1, evidência 66/0) · cobertura 756/756 (antes 479 + 277 cegas) · 547 multilinha + 209 de 1 linha = 2.567 linhas · paridade 756 = 756 (0 divergente) · conferência independente 0 problema · naive 12 (11 `Shield` + 1 `Cure Wounds`) · `Shield` 277: 39 EN / 38 «Escudo» + 1 `Shield` (`cube-of-force`) · `Cure Wounds` 277: 4 EN / 3 PT · lint **1206/1206** exit 0 · validador **1206/1206** exit 0 · servidor **35/35 · 333/333** · `i18n-lint.test.js` **18/18** (8 novos) · snapshot `20cab21f…` intacto · **Veredito APROVADO**.
- **Commit desta verificação:** `docs(review): verificacao do FIX-LINT` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`), só este arquivo (`app\docs\fase-b\traducao-srd\revisao-lint.md`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\fix-lint.md
 -> FIX-LINT: achado→correção→teste (:9-17); probes antes×depois (:19-33); testes (:35-55); diff/commit (:57-66); OBS-1 em :14, OBS-2 em :15
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\i18n-lint.mjs
 -> :86-93 recordDescriptionEN · :113-131 canonicalNameRules · :133-137 maskLongerNames · :139-148 checkEnCanonical · :152-165 checkTextHygiene · :168-183 checkInvariants · :186-189 checkProsePair · :194-217 checkDescriptionLines · :221-293 lintOverlayInvariants (:257-275 descricaoPt; :260-263 ramo EN vazio)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\i18n-lint.test.js
 -> :279-392 bloco REV40-02 (8 testes: :289, :297, :307, :319, :334, :351, :371, :378); :112-115 teste antigo 1206; fixture SNAPSHOT :30-93; CANONICAL :25-28 (ganhou Shield/Cure Wounds; diff 168/1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase7.md
 -> :27-30 REV40-02 original (o parecer que originou o FIX-LINT)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase7c.md
 -> :102, :146 lacuna seguia viva no PT-19/PT-20 (277 cegos)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> magic-items/armor · armor-1 · staff-of-healing · shield · cube-of-force (descricaoPt[8] «| Shield | 1 |»); equipment/amulet|emblem|reliquary («Escudo (Shield)»)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\srd-5.2.1.json
 -> snapshot 20cab21f… (1.966.533 B) — magic-items 277/277 com `desc` array, 0 `description`; `Mass Cure Wounds` × `Cure Wounds`; só leitura
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\nomes-canonicos-EN.json
 -> 10 `nomes`; `nomePtAprovado: { "Shield": "Escudo" }`
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> regras.fase2 :14 (Shield canônico, sem nomePt) · regras.fase3 :16 (Shield → «Escudo» aprovado) · regras.fase7 :20 · regras.fase7b :21 (REV41-08: Shield 29 EN → 0 PT no recorte M–Z)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\.github\workflows\ci.yml
 -> :67-68 job test-server roda `npm run lint:i18n -w server` (não precisou mudar)
C:\Users\jonna\AppData\Local\hermes\profiles\reviewer\cache\scratch\rlint\
 -> probe.mjs (16 sondas, HEAD × export 46a21e4) · fixture.mjs (fixture de 1 linha do teste, idem) · cobertura.mjs · paridade.mjs · independente.mjs · nomes.mjs (scratch desta verificação; old/ = git archive 46a21e4 app/server)
```
