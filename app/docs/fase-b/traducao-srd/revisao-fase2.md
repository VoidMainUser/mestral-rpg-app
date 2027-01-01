# PT-6 · Revisão da fase 2 da tradução PT-BR — magias de nível 0–3 (PT-5)

- **Card:** PT-6 (`t_0b02058a`; DESTINO `app\docs\fase-b\traducao-srd\revisao-fase2.md`) · **Data:** 2026-12-31.
- **HEAD revisado:** `6bdf020a9ba97ded745ecb3fc141fae28fb9f240` — «feat(catalog): traducao pt-BR da fase 2 (spells nv 0-3)» (PT-5), pai `aaf2100`. É a árvore conferida; no fim da conferência o HEAD avançou para `cb8c611` («docs: auditoria de consistencia dos docs»), commit **só de documentação** que não toca `app/server`, `app/web`, `app/e2e` nem este diretório — a árvore dos arquivos revisados é a do `6bdf020` (nota em §5).
- **Objeto (1 commit):** `6bdf020` — `catalog.pt-BR.json` (+902 linhas, 0 remoções), `glossario.json`, `manifest.pt-BR.json`, `test/catalog-i18n.test.js`, `test/i18n-lint.test.js` e `evidencia/pos-fase-b/pt5-fase2*`. Snapshot, `manifest.json`, `app/server/src/**`, `app/web/**` e `app/e2e/**` **não** aparecem no diff.
- **Método:** leitura de `proposta.md`, `revisao-fase1.md`, `revisao-fase1b.md`, `evidencia\pos-fase-b\pt5-fase2.md` e da pirâmide; leitura do diff e dos arquivos no HEAD; **hash próprio** do snapshot e do overlay; **script próprio** de auditoria (183/183 ids, 242 campos EN×PT: dados, números, `**`, quebras, espaço inicial, separador `\n   `, termos proibidos, nomes canônicos, 12 pares de glossário campo a campo, tokens EN); **probe `node`** sobre `catalog.js` real (merge, deep-equal, não-mutação, busca PT, 183 i18n/59 higher_level); execução real de `node scripts/i18n-lint.mjs`, `node scripts/catalog-ptbr.mjs --check`, `cd app\server && npm test`, `cd app\web && npm test` e `E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs`; leitura editorial EN×PT de **47/183** magias. Nada corrigido no produto; `web\` do original não lido; sem `kanban_create`; sem push.

---

## 1 · Veredito: **AJUSTES**

**0 Bloqueadores · 1 Atrito · 2 Polimentos.**

O conteúdo e o mecanismo passam com folga: **183/183 magias nv 0–3 traduzidas** e fiéis ao EN (0 erro grave na amostra de 47), overlay **só aditivo** (902/0), chaves permitidas, `campos.higher_level` nas **59** magias com `higher_level` (e nas outras 6 o bloco inline do EN ficou inline como no original), snapshot **byte a byte intocado** (`20cab21f…`), lint **198/198**, validador **198/198**, servidor **32 arquivos · 229/229**, e **nenhum assert afrouxado** (4 asserts de estado atualizados para 198 + 2 novos). A UI não precisou mudar: o overlay é lido dinamicamente e `Biblioteca.jsx` já monta o bloco «Nível superior (higher_level)» a partir de `entry.i18n.campos`.

O que segura o APROVADO é **um atrito de integração fora do conteúdo**: a spec e2e `18-pt2-traducao` ainda fixa que **Fireball é «item sem tradução»** — e `spells/fireball` agora tem `i18n` (`catalog.pt-BR.json:820`). Rodei: o teste **falha nos 2 projetos** (desktop e mobile) no assert `:100` (`heading "Texto do SRD (inglês)"` não existe mais; a ficha agora renderiza `section.cat-pt`). O job `e2e` do CI (`ci.yml:98-140`, passo `npm run e2e` em `:138`) roda a suíte inteira no próximo push → fica vermelho. Os 2 polimentos são de glossário (`ocorrenciasSnapshot` de 5 termos medidos sobre o JSON cru, não sobre a prosa; 2 abreviações novas em `find-steed` sem entrada).

---

## 2 · Achados `REV21-xx`

### REV21-01 · Atrito · dono: e2e (`tests/18-pt2-traducao.spec.mjs`) / PT-5
**O que falta:** `app\e2e\tests\18-pt2-traducao.spec.mjs:85-105` é o teste «item sem tradução (Fireball) mostra só o EN na lista e na ficha, sem bloco PT»: ele busca `fireball`, abre a ficha e exige `heading "Texto do SRD (inglês)"` (`:100`), `section.cat-pt` = 0 (`:101`), `.cat-nome-pt-linha` = 0 (`:102`) e «Ver original em inglês» = 0 (`:103`). No HEAD, `spells/fireball` tem `descricaoPt` + `campos.higher_level` (`app\server\catalog\pt-BR\catalog.pt-BR.json:820`; `getCatalogEntry('spells','fireball').i18n` existe — servidor `test/catalog-i18n.test.js:190-193`), então a ficha do Fireball passa a mostrar o cartão PT e **não** mostra mais «Texto do SRD (inglês)». PT-5 não tocou em `app\e2e` (não está no diff).
**Prova (execução real, HEAD `6bdf020`):**
`cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs -g "item sem tradução"` → **2 failed** (`desktop-1280x720` e `mobile-360x800`), ambos em `:100` — `Locator: getByRole('heading', { name: 'Texto do SRD (inglês)' }) — element(s) not found`.
Na mesma spec, os testes que não dependem da fase 2 passam quando o servidor efêmero está de pé (corrida do desktop: `:16` `caido`, `:107` `cego`, `:119` Licença e `:149` toggle **ok**). O job `e2e` do CI (`ci.yml:98-140`, passo `npm run e2e` em `:138`, 35×2) reprova no próximo push.
**Correção mínima:** trocar o exemplo do teste «item sem tradução» para uma magia **fora da fase 2** (ex.: `wish`, nv 9 — o servidor já usa essa contraprova em `catalog-i18n.test.js:198-200`), mantendo os mesmos asserts; e, se quiser, um bloco no mesmo spec para a ficha do `fireball` com o cartão PT + «Nível superior (higher_level)» + `h1` EN. Nada a mudar em `app\server` nem em `app\web` (o overlay é lido dinamicamente: `catalog.js:427`, `Biblioteca.jsx:164-198, :412-427`).

### REV21-02 · Polimento · dono: conteúdo/glossário
**O que falta:** 5 dos 36 termos novos do `glossario.json` têm `ocorrenciasSnapshot` que **não** reproduz a contagem na prosa do snapshot, só a contagem bruta (case-insensitive) sobre o arquivo JSON — que inclui **chaves** (ex.: `senses.darkvision` aparece como chave em 210 monstros):
- `Emanation` `glossario.json:226` = 94 (prosa: 83);
- `Blindsight` `:231` = 85 (prosa: 5);
- `Truesight` `:236` = 32 (prosa: 13; 14 com caixa);
- `Darkvision` `:241` = 257 (prosa: 17; 210 são chaves `darkvision` + 47 em valores);
- `spellcasting ability` `:301` = 137 (prosa: 129).
Os outros 31 termos novos batem exatamente com a prosa (medido: `spell save DC` 106, `attack roll` 562, `Magic action` 165, `Cantrip Upgrade` 15, `Using a Higher-Level Spell Slot` 6, `Death Saving Throw` 2…). O lint não usa esses números (não há erro mecânico).
**Por que polimento:** o glossário é a referência para as fases 3–5; um número que só fecha contando chaves JSON induz o próximo tradutor a um alvo errado de «aparições».
**Correção mínima:** recontar esses 5 sobre a prosa (mesmo método dos outros) **ou** registrar `metodo` no glossário («ocorrências = texto bruto do snapshot, case-insensitive, inclui chaves»). Só o JSON do glossário; manifest do overlay não muda.

### REV21-03 · Polimento · dono: conteúdo/glossário (find-steed)
**O que falta:** o bloco de estatísticas do `higher_level` de `spells/find-steed` (`catalog.pt-BR.json:570`) mantém o cabeçalho EN `MOD` e introduz duas abreviações PT que não existem em nenhuma entrada do `glossario.json`: `RES` («RES» para *SAVE*) e `BP` («BP igual ao seu Bônus de Proficiência», EN `PB equals your Proficiency Bonus`), além de `XP` e `ND` (glossário tem `Challenge Rating → Nível de Desafio`, sem sigla; a UI usa `ND` em `Biblioteca.jsx:408`, ok). A evidência (`pt5-fase2.md:69`) diz «0 palavra inglesa remanescente … fora de nomes de magia em EN e abreviações CA/CD» — `MOD`/`XP` ficam de fora dessa lista.
**Por que polimento:** a regra do próprio glossário é «decisão nova = entrada nova aqui» (`glossario.json:13`); `BP`/`RES` são cunhagem PT de fase 2 e não estão registradas, e `MOD` convive em inglês na mesma tabela.
**Correção mínima:** expandir `BP` → `Bônus de Proficiência` e manter `RES`/`MOD` (ou registrar as 3 siglas em `glossario.json` → `termos`/nota do `regras.fase2`); a linha é 1 string em `campos.higher_level`, números/dados inalterados (lint não muda).

---

## 3 · Checklist

### 3.1 Integridade do snapshot e do overlay
| Item | Estado | Evidência |
|---|---|---|
| `srd-5.2.1.json` intocado (hash/boot ok) | ☑ | sha256 próprio `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b`, 1.966.533 bytes; `git diff aaf2100..6bdf020 -- srd-5.2.1.json manifest.json` = **vazio** (último commit neles: `a9190d7`); `loadCatalog()` (probe) sobe com o overlay carregado; `catalog-ptbr --check` → «snapshot 20cab21f9836… intacto» |
| Overlay só aditivo, arquivo separado | ☑ | `git diff --numstat aaf2100..6bdf020 -- catalog.pt-BR.json` = **902 insertions, 0 deletions**; 137.762 bytes; sha256 próprio `fac5ae125f1d3c519b7a8a38e8b7bb976cee3f077e5eccf10924e207fc152083` = `manifest.pt-BR.json:5`; `manifest` coerente (`bytes` 137762, `entries` 198, `sourceSnapshotSha256` `20cab21f…`) |
| Só chaves permitidas | ☑ | script próprio: 0 entrada com chave fora de `{nomePt, descricaoPt, campos}`; nas 183 `spells/*` só `campos.higher_level`; leitura estrita do lint (`readOverlayStrict`) aceita 198/198 |
| ids existentes e todo o recorte da fase 2 | ☑ | script próprio: `spells` nv ∈ {0,1,2,3} = **27+57+57+42 = 183**; overlay `spells/` = 183; diferença simétrica **vazia**; 0 `spells/*` com `level > 3`; 0 id fora de `conditions/`+`spells/`; `conditions/` 15/15 **idênticas** ao commit `aaf2100` (comparação programática) |
| `descricaoPt` e `campos.higher_level` completos | ☑ | 183/183 com `descricaoPt`; EN `higher_level` 59 ↔ `campos.higher_level` 59 (0 faltando, 0 sobrando); 7 sem `nomePt` (5 canônicas: `fireball`, `shield`, `magic-missile`, `fire-bolt`, `cure-wounds` + `shillelagh`, `hex` — documentado em `glossario.json` `regras.fase2`) |
| Glossário fixo respeitado | ☑ | `termos` 24 → **60** (+36, 0 antigos alterados), só +`regras.fase2`, `termosProibidosNoPt` inalterado; cobertura campo a campo (12 pares: `saving throw`→teste de resistência, `advantage`→vantagem, `disadvantage`→desvantagem, `spell slot`→espaço de magia, `cantrip`→truque, `bonus action`→ação bônus, `reaction`→reação, `hit points`→pontos de vida, `concentration`→concentração, `armor class`→Classe de Armadura, `attack roll`→jogada de ataque, `ability check`→teste de habilidade): **0 campo** com EN e sem o termo PT; 0 termo proibido no PT (lint + script) |
| Nomes canônicos EN preservados | ☑ | lint: `nomes-canonicos-EN.json` (10 nomes) 0 violação; no corpo PT, `Magic Missile` mantido em `shield`; `Polymorph` (`moonbeam`), `Hallow` (`detect-evil-and-good`), `Raise Dead` (`gentle-repose`) mantidos em EN (magias fora da fase 2); magias já traduzidas referidas pelo `nomePt` exato (`Detectar Magia`, `Rajada de Vento`, `Tranca Arcana`, `Alarme`, `Glifo de Proteção`, `Ver o Invisível`, `Crescimento de Plantas`) |
| Números, dados e negritos iguais ao EN | ☑ | script próprio nos **242** campos (183 `descricaoPt` + 59 `higher_level`): multiconjunto de dados **242/242 iguais**, multiconjunto de números **242/242 iguais** (nem falta nem sobra), `**` **242/242**, quebras de linha **242/242**, espaço inicial **242/242**, separador `\n   ` **242/242** |
| Anomalias do EN preservadas | ☑ | 10 descrições com espaço inicial (`dancing-lights, flame-blade, fly, heat-metal, knock, message, misty-step, moonbeam, plant-growth, rope-trick`); `\n   ` em `hunters-mark, call-lightning, stinking-cloud`; bloco inline «Usando um Espaço de Magia de Nível Superior.» nas **6** (`cure-wounds, dragons-breath, prayer-of-healing, ray-of-sickness, shatter, thunderwave`) e **sem** `campos.higher_level`; tabela de `augury` (mesma estrutura de linhas/pipe); bloco de estatísticas de `find-steed` (tabela, números `+4/-2/1d8/2d8/110/XP 0`…); `animate-dead` mantém `(veja "Monstros." …)`; 105 descrições com `\n` = EN |
| `i18n-lint` cobre e passa | ☑ | `node scripts/i18n-lint.mjs` → `invariantes ok: 198/198 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto`, **exit 0**. Cobertura lida no script (`scripts/i18n-lint.mjs:100-200`): leitura estrita (schema/chaves/caminhos/ids), dados `\d+d\d+`, números `\d+`, nomes canônicos, `nomePt` só com `nomePtAprovado`, `termosProibidosNoPt` por `\b`, vazio/placeholder. **Não** coberto pelo lint (conferido por script próprio): positivos do glossário, `**`, quebras, espaço inicial, `\n   ` |
| Manifest/sha coerente | ☑ | ver 3.1; `node scripts/catalog-ptbr.mjs --check` → `overlay valido: 198 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0) |
| Testes do servidor verdes, sem assert afrouxado | ☑ | `cd app\server && npm test` → **32/32 arquivos · 229/229** (10,6 s; baseline PT-4b era 229/229). Diff dos testes: só 4 asserts de estado 15→198 (`catalog-i18n.test.js` `:120, :132` e `i18n-lint.test.js` `:62, :65, :191`); `fireball.i18n` passou de negativo a positivo **com** `nomePt` ausente e `description/level/school` iguais ao snapshot (`:190-196`), **e** ganhou contraprova `wish` (nv 9) sem `i18n` (`:198-200`); nenhum assert removido/afrouxado |
| Amostra auditada | ☑ | **47/183** magias lidas EN×PT integrais (**25,7%**): 31 sistemáticas (todo 6º id em ordem alfabética: `acid-arrow, animal-messenger, barkskin, blur, chromatic-orb, continual-flame, darkness, detect-thoughts, dragons-breath, ensnaring-strike, fear, fireball, gaseous-form, guiding-bolt, heroism, ice-knife, knock, locate-object, magic-mouth, message, nondetection, prayer-of-healing, purify-food-and-drink, revivify, see-invisibility, shining-smite, slow, spider-climb, suggestion, unseen-servant, web`) + 16 dirigidas (`cure-wounds, dancing-lights, shield, find-steed, augury, animate-dead, hunters-mark, shillelagh, hex, misty-step, aid, moonbeam, thunderwave, heat-metal, ray-of-sickness, shatter, spirit-guardians` — 17 lidas, 1 já na sistemática). Método: leitura própria sentença a sentença + script de invariantes nos 242 campos. Resultado: **0 erro grave**, 0 typo (conferi «presságio» no Priberam: grafia correta), 0 resíduo EN além de nomes de magia/abreviações de `find-steed`; omissões/adições de sentido: nenhuma encontrada. Observações viraram REV21-02/03 |
| UI não precisou mudar | ☑ (com REV21-01) | overlay lido dinamicamente: `catalog.js:427` (`applyOverlayEntry`); `Biblioteca.jsx:164-198` (`ROTULO_CAMPO_PT.higher_level` `:165`, `blocosPt` itera `i18n.campos`), `:397-399` (`nomePt` opcional — `fireball` sem `nomePt` não quebra), `:412-427` (cartão «Tradução de apoio» + `<details>` EN). Probe: `183/183` `spells` nv 0–3 com `i18n`, `59` com `campos.higher_level`; `fireball` sem `i18n` = deep-equal ao registro do snapshot; registro do snapshot não mutado; busca PT funciona (`bola de fogo` → Fireball 1º; `raio de luar` → `Moonbeam (Raio de Luar)`; `pressagio` → `Augury (Presságio)`; `caido` → `Prone (Caído)`; `prone` → Prone 1º); `wish` sem `i18n`. **Nada em `app\web` precisou mudar** — o que quebrou foi o teste e2e `18` (REV21-01) |

### 3.2 Conteúdo das magias (PT-5) — **183/183**
- **Cobertura:** 183 de 183 magias nv 0–3 (27 nv 0, 57 nv 1, 57 nv 2, 42 nv 3), sem faltar nem sobrar; 176 com `nomePt`; 183 com `descricaoPt`; 59 com `campos.higher_level`.
- **Fidelidade:** 47/47 da amostra fiéis ao EN; dados/números/`**`/quebras idênticos em 100% dos 242 campos; anomalias do EN preservadas (lista em 3.1). Distribuição de comprimento: 0 outlier (<55% ou >160% do EN); PT 104.361 chars × EN 97.112 chars (PT ~7% maior, normal para PT-BR).
- **Terminologia:** 100% do glossário nos campos que exigem (12/12 pares); nomes de magia PT coerentes e sem colisão (0 `nomePt` duplicado, 0 `nomePt` igual a nome EN de outra magia).

| Achado | Severidade | Arquivo:linha | Correção mínima | Dono |
|---|---|---|---|---|
| REV21-01 e2e `18` ainda fixa Fireball «sem tradução» → **2/2 failed** | Atrito | `app\e2e\tests\18-pt2-traducao.spec.mjs:85-105` (`:100`) | usar magia fora da fase 2 (ex.: `wish`) no teste «item sem tradução» (+ bloco opcional p/ `fireball` PT + `higher_level`) | e2e / PT-5 |
| REV21-02 `ocorrenciasSnapshot` de 5 termos só fecha contando chaves JSON | Polimento | `glossario.json:226, :231, :236, :241, :301` | recontar na prosa **ou** declarar o método | conteúdo/glossário |
| REV21-03 `BP`/`RES`/`MOD` em `find-steed` sem entrada no glossário | Polimento | `catalog.pt-BR.json:570` | expandir `BP` → «Bônus de Proficiência» ou registrar as siglas | conteúdo/glossário |

---

## 4 · Testes e medições — rodados de verdade (HEAD `6bdf020`)

| Suíte | Comando | Resultado |
|---|---|---|
| Lint i18n (CLI) | `cd app\server && node scripts/i18n-lint.mjs` | `invariantes ok: 198/198 … 0 termo proibido, snapshot 20cab21f9836… intacto` — **exit 0** |
| Validador do overlay | `cd app\server && node scripts/catalog-ptbr.mjs --check` | `overlay valido: 198 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` — **exit 0** (lista os 198 ids) |
| Servidor (Vitest) | `cd app\server && npm test` | **32/32 arquivos · 229/229** (10,6 s) |
| Web (Vitest/jsdom) | `cd app\web && npm test` | **23/23 arquivos · 230/230** (6,3 s) — worktree inclui arquivos do card AJ1 (não commitados); não é artefato do PT-5 |
| E2E `18-pt2-traducao` (Fireball) | `cd app\e2e && E2E_SKIP_BUILD=1 npx playwright test tests/18-pt2-traducao.spec.mjs -g "item sem tradução"` | **2 failed** (desktop-1280x720 e mobile-360x800), `:100` — **REV21-01** |
| E2E `18-pt2-traducao` (demais) | mesma spec, `-g "cego"` e corrida completa | `cego` **2/2 ok**; no desktop, `:16` `caido`, `:107`, `:119`, `:149` **ok**; nas corridas completas os testes seguintes do mobile caíram com `ERR_CONNECTION_REFUSED` (servidor efêmero derrubado — provável concorrência de outro card no mesmo worktree; ver §5) |
| Hashes próprios | `sha256sum` | snapshot `20cab21f…` (1.966.533 bytes); overlay `fac5ae12…` (137.762 bytes) = `manifest.pt-BR.json:5` |
| Auditoria EN×PT | script próprio (Python) | 183/183 ids; 242 campos: dados/números/`**`/quebras/espaço inicial/`\n   ` **242/242**; 0 termo proibido; 0 canônico ausente; 12 pares de glossário 0 lacunas; 0 token EN suspeito |
| Merge/busca | probe `node` | `overlay loaded entries: 198`; `fireball` sem `i18n` = deep-equal ao snapshot; snapshot não mutado; 183 com `i18n`, 59 com `higher_level`; `wish` sem `i18n`; buscas PT ok |

---

## 5 · O que não verifiquei e observações

- **Suíte e2e completa (35×2):** não rodei; só a spec `18` (a que depende do overlay real). As corridas completas da spec 18 sofreram `ERR_CONNECTION_REFUSED` em testes após a primeira falha — o servidor efêmero do Playwright caiu no meio (o mesmo worktree está sendo usado por outro card: `app/web/src/screens/Ajuda.jsx`, `app/web/src/styles/app.css`, `landing.css` modificados, `dist` recompilado às 23:34 e probes em `app/e2e`); por isso reporto só os resultados isolados/reprodutíveis.
- **Revisão editorial de 100% dos 183 textos:** não feita — li 47/183 integrais (§3.1) + varreduras automatizadas em 242/242 campos. Os outros 136 têm garantia mecânica (dados/números/negrito/anomalias/glossário), não leitura humana.
- **Leitor de tela real (NVDA/VoiceOver), Safari/iOS/Android, zoom 200 %, contraste por razão:** não testados.
- **`web\` do original:** não lido.
- **Fases futuras:** `spells` nv 4–9 (156) e os 52 registros restantes do grupo da fase 1 da proposta (`skills` 18, `weapon-masteries` 8, `feats` 17, `species` 9) seguem «só EN» — fora deste recorte (confirmado: `wish` sem `i18n`; overlay só com `conditions/`+`spells/` nv 0–3).
- **Observação de HEAD/worktree:** durante a conferência o HEAD avançou de `6bdf020` para `cb8c611` («docs: auditoria de consistencia dos docs», 31/12 23:40) — commit **só de docs** (README/CONTRIBUTING/`app\docs\**`/`evidencia\pos-fase-b\doc-auditoria*`), sem tocar `app/server`, `app/web`, `app/e2e` nem `app\docs\fase-b\traducao-srd\revisao-*.md`; em `proposta.md` só atualizou status/testes mantendo a numeração de linhas (as citações `:55`, `:56`, `:165-168`, `:230` continuam válidas). O worktree também tinha alterações não commitadas de outros cards (AJ1/AJ2: `app/web/src/screens/Ajuda.jsx`, `app/web/src/main.jsx`, `app.css`, `landing.css`, `app/e2e/tests/13,16,19*`, `_aj2-probe*`, `app/e2e/helpers/oclusao.mjs`, `evidencia/pos-fase-b/aj1-ajuda-layout.md`) — **não tocadas nem commitadas** por esta revisão; o commit desta revisão contém só o `revisao-fase2.md`.
- **Nota de escopo (não é achado):** a «fase 1» da proposta tem 67 registros (`proposta.md:55`) e o PT-3 entregou 15 condições; os 52 restantes continuam pendentes — o PT-5 registrou isso na evidência (`pt5-fase2.md:11, :79`) e não os tocou.

---

## 6 · HEAD, números e commits

- **HEAD revisado:** `6bdf020a9ba97ded745ecb3fc141fae28fb9f240` — «feat(catalog): traducao pt-BR da fase 2 (spells nv 0-3)»; pai `aaf2100`. HEAD no momento do commit desta revisão: `cb8c611` (docs-only; ver §5).
- **Números:** server **229/229** (32 arquivos); web **230/230** (23 arquivos, worktree com AJ1); lint i18n **198/198**; validador **198/198**; e2e 18: **1 teste × 2 projetos failed** (REV21-01), demais ok quando o servidor está de pé; overlay `fac5ae12…` (198 entradas, 137.762 bytes); snapshot `20cab21f…` intacto; recorte **183/183** (27/57/57/42); 242 campos auditados; amostra **47/183**.
- **Commit desta revisão:** `docs(review): revisao da fase 2 da traducao PT-BR` — **local, sem push** (sha em `metadata.commits` no `kanban_complete`).

---

SOURCES (NAVEGAÇÃO)
```
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\proposta.md
 -> §3 fases (:48-64); §4 overlay (:68-122); §5 glossário/não-traduzir (:125-157); §6.3 lint (:165-168); §10 (:214-230)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase1.md
 -> padrão e achados REV15-01…08 (fase 1)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\docs\fase-b\traducao-srd\revisao-fase1b.md
 -> re-review do FIX-PT (base dos testes 32/229 e do lint)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt5-fase2.md
 -> evidência do PT-5 (:10 183; :17-18 sha/bytes; :24 UI dinâmica; :44-52 invariantes/anomalias; :61-63 validação)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\evidencia\pos-fase-b\pt5-fase2\03-dossiers\ids-fase2.md
 -> 183 ids (conferido: 183/183 = overlay)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\catalog.pt-BR.json
 -> :508-512 augury; :566-570 find-steed (REV21-03); :820 fireball (REV21-01); :142 shillelagh; :359 hex; :448 shield
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\glossario.json
 -> :13 consistência; :14 regras.fase2; :16-322 termos (60); :226,:231,:236,:241,:301 contagens (REV21-02); :324-329 termosProibidosNoPt
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\manifest.pt-BR.json
 -> :5-9 sha fac5ae12…, 137762 bytes, 198 entradas, sourceSnapshotSha256 20cab21f…
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\catalog\pt-BR\nomes-canonicos-EN.json
 -> :7-18 10 nomes; :19 nomePtAprovado {}
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\i18n-lint.mjs
 -> :41-43 padrões; :100-200 lintOverlayInvariants; :218-240 lintCatalogDir; :256-286 CLI
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\scripts\catalog-ptbr.mjs
 -> validador schema/hash/ids (--check)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog.js
 -> :341-415 searchCatalog; :418-428 getCatalogEntry (:427 applyOverlayEntry)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\src\catalog-i18n.js
 -> leitura estrita, chaves/caminhos permitidos, merge
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\catalog-i18n.test.js
 -> :120-136 198 entradas (15+183); :186-200 fireball com i18n + wish sem i18n; :206-209 busca
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\server\test\i18n-lint.test.js
 -> :62-65 checked 198; :191 CLI 198/198
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\e2e\tests\18-pt2-traducao.spec.mjs
 -> :16-83 Prone caido; :85-105 Fireball «sem tradução» (REV21-01, assert :100); :107-117 cego; :119-146 Licença; :149-206 toggle
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\screens\Biblioteca.jsx
 -> :164-198 ROTULO_CAMPO_PT/blocosPt (higher_level :165); :397-399 nomePt opcional; :412-427 cartão PT + original EN
C:\Users\jonna\Documents\mestral-rpg-ui-driven\app\web\src\styles\app.css
 -> :329-355 bloco PT-2 / summary list-item / toggle (intocado pelo PT-5)
C:\Users\jonna\Documents\mestral-rpg-ui-driven\.github\workflows\ci.yml
 -> :61-68 server + lint:i18n; :70-96 test-web; :98-140 e2e (npm run e2e :138)
```
