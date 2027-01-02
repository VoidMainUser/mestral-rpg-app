# Evidência — FIX-I18N-PATHS · paths de prosa de `classes` e `backgrounds` no overlay (REV42-02)

**Card:** FIX-I18N-PATHS (`t_105da344`) · **Data:** 2027-01-01 (01:00 BRT)
**Origem:** `app\docs\fase-b\traducao-srd\revisao-fase8.md` (PT-22, herdado do PT-21) — **REV42-02 (lane de código)**: a prosa EN de `classes` (16.285 chars) e `backgrounds` (528 chars) não tinha path aceito em `app\server\src\catalog-i18n.js` — «0 sem PT» valia por **registro** (`nomePt`), não pela prosa: o overlay com essa prosa era **recusado** (`overlay_invalid_path` → catálogo subia só em EN).
**HEAD de partida:** `b420c80` (`fix(web): textoSrd das categorias novas (subclasses, subspecies, classes, backgrounds)`).
**DESTINO editado:** `app\server\src\catalog-i18n.js`, `app\server\scripts\i18n-lint.mjs`, `app\server\test\catalog-i18n.test.js`, `app\server\test\i18n-lint.test.js`, `evidencia\pos-fase-b\fix-i18n-paths.md` (este arquivo).
**Não tocado:** overlay (`app\server\catalog\pt-BR\catalog.pt-BR.json`, `manifest.pt-BR.json`, `glossario.json`, `nomes-canonicos-EN.json` — 0 byte alterado), snapshot `srd-5.2.1.json` (hash `20cab21f9836…` intacto), `app\server\src\catalog.js`, `app\web\`, `app\e2e\`, `web\` do original (não lido); sem `kanban_create`; **commit local, sem push**. Nada foi traduzido (card de conteúdo fica para o orquestrador).

## 1 · Achado → correção → arquivo → teste

| Achado | Correção aplicada | Arquivo | Teste |
|---|---|---|---|
| **REV42-02** — `validateCampos` (`catalog-i18n.js:118-143` no HEAD) só aceitava (i) escalares de `OVERLAY_PROSE_FIELDS` (`description`, `higher_level`, `summary`, `notes`) e (ii) `^([a-z_]+)\[(\d+)\]\.(desc\|description)$` (array de 1º nível). `classes` e `backgrounds` não têm `description`/`desc` no topo → **não havia path** para `spellcasting.info[0].desc[0]`, `proficiency_choices[0].desc`, `starting_equipment_options[0].desc`, `primary_ability.desc`, `multi_classing.proficiency_choices[0].desc`, `*.choice.desc`, `equipment_options[0].desc`. Overlay com essa prosa → `overlay_invalid_path` → overlay inteiro inválido → **EN only** (probe §3). | Lista fechada nova `OVERLAY_PROSE_DEEP_PATHS` (9 templates, §2) + resolvedor genérico `resolveProsePath(record, path)` (escalar, array de 1º nível, aninhado; só propriedade **própria**; folha tem de ser `string`) + `isOverlayProsePath(path)` (escalar **ou** array de 1º nível **ou** template da lista nova). `validateCampos` passa a validar com os dois: o caminho tem de estar na lista **e** resolver para string no registro do snapshot. Os paths antigos passam pelo mesmo resolvedor — sem mudança de comportamento. | `app\server\src\catalog-i18n.js:58-121` (`OVERLAY_PROSE_DEEP_PATHS`, `prosePathTemplate`, `resolveProsePath`, `isOverlayProsePath`), `:172-195` (`validateCampos`) | `catalog-i18n.test.js` (§5) |
| **Lint cego para 91 dos 122 caminhos** — `resolveProse` local (`i18n-lint.mjs:95-105`) repetia a regex de 1º nível: `spellcasting.info[0].desc[0]` (13.528 chars), `primary_ability.desc` (147), `multi_classing.proficiency_choices[].desc` (23) e os 3 `*.choice.desc` (107) davam EN `''` → `checkProsePair` pulava os invariantes EN⊆PT (só a higiene do PT rodava). | `resolveProse` do lint passou a chamar o **mesmo** `resolveProsePath` do validador (o lint importa de `catalog-i18n.js`). Constantes locais `PROSE_ARRAY_PATH`/`OVERLAY_PROSE_FIELDS` removidas do lint (uma fonte só). Probe `lintOverlayInvariants` puro (§3): 6 → **8** violações no mesmo overlay adulterado (as 2 de `spellcasting.info[0].desc[2]` estavam cegas). | `app\server\scripts\i18n-lint.mjs:36-41` (import), `:94-102` (`resolveProse`) | `i18n-lint.test.js` (§5) |

**Nenhum invariante foi afrouxado e nenhum path antigo saiu:** `OVERLAY_PROSE_FIELDS` e `OVERLAY_PROSE_ARRAYS` seguem iguais; `validateCampos` continua exigindo lista fechada **e** existência no snapshot; `notes` (que não existe no snapshot) continua recusado; chave mecânica (`name`, `hit_die`…) continua `overlay_invalid_path`; o texto PT continua passando por `validateTextField` (≤ 20.000 chars, não-vazio, sem HTML). O `applyOverlayEntry`, o manifesto e a busca (`catalog.js` indexa todo o `overlayEntry` genericamente) não precisaram mudar.

## 2 · Paths aceitos agora (9 templates · 122 caminhos concretos · 16.813 chars · 16 registros)

Medido pelo script-probe (`isOverlayProsePath` + `resolveProsePath` sobre o snapshot real, 01/01/2027) — o mesmo número está travado em teste (`catalog-i18n.test.js`, último `it` do bloco REV42-02):

| Template (forma-modelo) | Tipo | Registros | Caminhos | Chars EN |
|---|---|---:|---:|---:|
| `spellcasting.info[].desc[]` | classes | 8 | 72 | 13.528 |
| `starting_equipment_options[].desc` | classes | 12 | 12 | 1.374 |
| `proficiency_choices[].desc` | classes+backgrounds | 13 | 15 | 1.153 (1.106 + 47) |
| `equipment_options[].desc` | backgrounds | 4 | 4 | 481 |
| `primary_ability.desc` | classes | 12 | 12 | 147 |
| `starting_equipment_options[].from.options[].items[].choice.desc` | classes | 1 | 1 | 37 |
| `starting_equipment_options[].from.options[].items[].choice.from.options[].choice.desc` | classes | 1 | 2 | 37 |
| `proficiency_choices[].from.options[].choice.desc` | classes | 1 | 2 | 33 |
| `multi_classing.proficiency_choices[].desc` | classes | 1 | 2 | 23 |
| **Total** | | **16 (12+4)** | **122 (117+5)** | **16.813 (16.285+528)** |

Forma do caminho no overlay: `campos` plano, com o índice concreto — ex.: `"spellcasting.info[0].desc[0]": "<PT>"`, `"equipment_options[0].desc": "<PT>"`. Compatível com o que o PT-21 gerou (na época só `nomePt`) e com `blocosPt` do web (que itera `i18n.campos` e mostra o texto; para os paths aninhados o rótulo cai no próprio caminho — **fora do escopo** deste card, `app\web\` é intocado).

**Fora da lista fechada (continua EN, de propósito):** `spellcasting.info[].name` (46 cabeçalhos, 448 chars: «Cantrips», «Spellcasting Ability»…), nomes de itens/proeficiências (`*.item.name`, `*.of.name`, `*.of.note`), `url`/`index`/`option_type` (mecânica).

## 3 · Probes — antes (HEAD `b420c80`) × depois (execução real, `node`, 01/01/2027)

Lint do HEAD arquivado com `git archive HEAD app/server/scripts/i18n-lint.mjs app/server/src` (sem tocar no repo) e comparado com o lint da árvore de trabalho, sobre uma **cópia** do catálogo real em diretório temporário com overlay sintético (`manifest.pt-BR.json` regerado):

| Probe (overlay sintético) | ANTES (HEAD) | DEPOIS |
|---|---|---|
| PT correto em `classes/bard` (`spellcasting.info[0].desc[0]`, `proficiency_choices[0].desc`, `starting_equipment_options[0].desc`, `primary_ability.desc`) + `backgrounds/acolyte` (`equipment_options[0].desc`) | `exit 1` — `FALHA [overlay_invalid_path]: overlay_invalid_path: classes/bard:spellcasting.info[0].desc[0]` (**overlay inteiro recusado → EN only**) | `exit 0` — `invariantes ok: 1326/1326 entrada(s) … snapshot 20cab21f9836… intacto` |
| PT adulterado (sem «4», «10» em `spellcasting.info[0].desc[2]`; sem «2», «19», «90» em `starting_equipment_options[0].desc`; sem «10», «8», «50» em `equipment_options[0].desc`) | `exit 1` — `overlay_invalid_path` (`classes/bard:spellcasting.info[0].desc[2]`) | `exit 1` — **8 `numero_ausente`**: `campos.spellcasting.info[0].desc[2]` «4», «10»; `campos.starting_equipment_options[0].desc` «2», «19», «90»; `campos.equipment_options[0].desc` «10», «8», «50» |
| `lintOverlayInvariants` puro (sem leitura estrita) no MESMO overlay adulterado | `ok=false`, **6 violações** (só `starting_equipment_options[0].desc` + `equipment_options[0].desc`; `spellcasting.info[0].desc[2]` **cego**) | `ok=false`, **8 violações** (+ «4» e «10» de `spellcasting.info[0].desc[2]`) |
| Path fora da lista: `classes/bard` → `campos["spellcasting.info[0].name"]` | `overlay_invalid_path` | `overlay_invalid_path` (continua recusado) |
| Cegueira do lint antigo (medida no snapshot real) | 31/122 caminhos resolviam (3.008 chars: `proficiency_choices[].desc`, `starting_equipment_options[].desc`, `equipment_options[].desc` — arrays de 1º nível); **91/122 cegos** (13.805 chars) | 122/122 resolvidos (16.813 chars) |

## 4 · Quanto PT existe agora e quanto falta (overlay real, intocado)

Medido no overlay real (`catalog\pt-BR\catalog.pt-BR.json`, 1.326 entradas) com os paths novos ligados:

| | Registros | Caminhos | Chars |
|---|---:|---:|---:|
| Prosa EN agora **aceita** pelo validador (capacidade) | 16 (12 classes + 4 backgrounds) | 122 | 16.813 |
| Prosa com **PT no overlay real hoje** (`campos` desses ids) | 0 | 0 | **0** |
| **Falta traduzir** | **16** | **122** | **16.813** |

Detalhe: os 16 registros têm **só `nomePt`** no overlay (classes/barbarian, bard, cleric, druid, fighter, monk, paladin, ranger, rogue, sorcerer, warlock, wizard; backgrounds/acolyte, criminal, sage, soldier) — `Object.keys(entry)` é `['nomePt']` em 16/16 (travado em teste). Ou seja: depois deste card a prosa **pode** entrar no overlay e o lint a verifica; o **conteúdo PT** (16.813 chars: 72/13.528 de `spellcasting.info[].desc[]`, 12/1.374 de `starting_equipment_options[].desc`, 15/1.153 de `proficiency_choices[].desc`, 4/481 de `equipment_options[].desc`, 12/147 de `primary_ability.desc`, 7/130 dos `*.choice.desc` 107 + `multi_classing` 23) segue em EN — **card de conteúdo** (não traduzido aqui).

## 5 · Testes — execução real (esta máquina, 2027-01-01)

| Suíte / comando | Resultado |
|---|---|
| `cd app\server && node scripts\i18n-lint.mjs` | `invariantes ok: 1326/1326 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` · **exit 0** |
| `cd app\server && node scripts\catalog-ptbr.mjs --check` | `overlay valido: 1326 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` · **exit 0** (overlay intocado) |
| `cd app\server && npx vitest run test\catalog-i18n.test.js` | **46/46** (38 do HEAD + 8 novos) |
| `cd app\server && npx vitest run test\i18n-lint.test.js` | **23/23** (18 do HEAD + 5 novos) |
| `cd app\server && npm test` | **35/35 arquivos · 347/347** (334 do HEAD + 13 novos; 0 assert removido/afrouxado) |

**8 testes novos** — `catalog-i18n.test.js`, bloco `REV42-02 — prosa aninhada de classes e backgrounds: paths aceitos no overlay (FIX-I18N-PATHS)` (fixture com overlay sintético; overlay real só na regressão/medição):

1. **(a)** validador estrito aceita os 9 templates novos no fixture e resolve PT (`entries.get('classes/bard').campos['spellcasting.info[0].desc[0]']`…);
2. **(a)** `classes/bard`: os 9 campos PT resolvidos; prosa EN (`spellcasting.info[0].desc[0]`, `proficiency_choices[0].desc`, `starting_equipment_options[0].desc`, `primary_ability.desc`), cabeçalho `spellcasting.info[0].name` («Cantrips») e mecânica intactos (`{...entry, i18n}` deep-equal ao snapshot; snapshot em memória não ganha `i18n`);
3. **(a)** `classes/monk` (3 níveis de `choice.desc`), `backgrounds/acolyte` (`equipment_options[0].desc`) e `backgrounds/soldier` (`proficiency_choices[0].desc`) em PT, EN intacto;
4. **(b)** fallback EN: `classes/fighter` no fixture fica só com `nomePt` (prosa EN); overlay **real** → `classes/bard` = `{locale:'pt-BR', nomePt:'Bardo'}` sem `campos`, `backgrounds/sage` = `{locale:'pt-BR', nomePt:'Sábio'}`;
5. **(c)** regressão no MESMO overlay: `spells/fireball` (descricaoPt + `campos.higher_level`), `conditions/prone` (nomePt + descricaoPt) e `monsters/aboleth` (`actions[0].desc`) idênticos ao `SAMPLE_OVERLAY`; real: `conditions/prone` «Caído» e `spells/fireball` `higher_level` com `1d6`;
6. **(d)** 12 rejeições `overlay_invalid_path` (detalhe `id:path`): `spellcasting.info[0].name`, `spellcasting.info[9].desc[0]`, `spellcasting.info[0].desc[9]`, `spellcasting.info[0].desc` (array), `equipment_options[0].desc` em class, `starting_equipment_options[0].desc`/`primary_ability.desc` em background, `name`, `hit_die.desc`, `spellcasting.info[0].desc[0].x`, `equipment_options[0].desc[1]`, `proficiency_choices[9].from.options[0].choice.desc`;
7. `resolveProsePath`/`isOverlayProsePath` unitários: escalar/array/aninhado, não-folha → `undefined`, protótipo (`__proto__.x`, `constructor`) → `undefined`, lista fechada (`name`/`spellcasting.info[0].name` → `false`);
8. medição no snapshot real: 9 templates, classes **117 caminhos/16.285 chars/12 registros**, backgrounds **5/528/4**, e overlay real com `Object.keys(entry) === ['nomePt']` em 16/16 (0 chars PT desses paths).

**5 testes novos** — `i18n-lint.test.js`, bloco `REV42-02 — paths de prosa aninhados (classes/backgrounds) entram na comparação EN×PT` (snapshot mínimo: `classes/bard` com `spellcasting.info[0].desc[]` (1d6) e `backgrounds/acolyte` com `equipment_options[0].desc` (8 GP / 50 GP)):

1. PT correto nos paths aninhados → 0 violações;
2. `spellcasting.info[0].desc[1]` sem `1d6` → `dado_ausente` + `numero_ausente` «1» e «6» (detalhe `campos.spellcasting.info[0].desc[1]: …`) — antes cego (EN `''`);
3. `equipment_options[0].desc` sem «8» → `numero_ausente` `campos.equipment_options[0].desc: numero «8» EN=1 PT=0`;
4. `spellcasting.info[0].desc[0]` com «advantage» → `termo_proibido_no_pt` (`campos.spellcasting.info[0].desc[0]: advantage`);
5. `lintCatalogDir` no catálogo real → `ok:true`, `1326/1326`, 0 violações.

Os 334 testes anteriores passam sem alteração de asserção (só o comentário do teste PT-21 foi atualizado — a prosa de classes/backgrounds agora tem path aceito, mas o overlay real segue sem ela).

## 6 · Diff e commit

- `git diff --stat`: `app\server\src\catalog-i18n.js` (+83/−…), `app\server\scripts\i18n-lint.mjs` (18), `app\server\test\catalog-i18n.test.js` (+318), `app\server\test\i18n-lint.test.js` (+139), `evidencia\pos-fase-b\fix-i18n-paths.md`. **Zero** em `app\server\catalog\**` (overlay/snapshot/manifesto), `app\web\**`, `app\e2e\**`.
- **Commit local** (sem push): `feat(catalog): paths de prosa de classes e backgrounds no overlay (REV42-02)`.
