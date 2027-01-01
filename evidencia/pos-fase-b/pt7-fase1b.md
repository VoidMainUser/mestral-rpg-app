# PT-7 · Fase 1b — tradução PT-BR de skills (18), weapon-masteries (8), feats (17) e species (9) do catálogo SRD 5.2.1

**Card:** PT-7 (`t_4327a00d`) · **Data:** 2027-01-01 · **Fase:** 1b (restante da fase 1)
**Fonte:** `app\docs\fase-b\traducao-srd\proposta.md` (aprovada pelo dono em 31/12/2026) — §3 linha 55 (`1 — Condições + consulta rápida`: `conditions` (15), `skills` (18), `weapon-masteries` (8), `feats` (17), `species` (9) = 67 registros), §10 linha 223 (os mesmos 67 registros), §5 (glossário/regra de não-traduzir), §6.3 (lint de invariantes). A fase 1a (15 `conditions`, PT-3) e a fase 2 (183 `spells` nv 0–3, PT-5) já estavam entregues; este card fecha os **52** registros restantes do grupo da fase 1.
**Pirâmide:** `evidencia\pos-fase-b\pt7-fase1b\00-index.md` (resumo em 1 tela, mapa doc↔código, dossiês com ids, validação e amostras).

## 1 · Escopo — qual é o «restante da fase 1»

- A proposta agrupa a fase 1 em **67 registros**: `conditions` 15 + `skills` 18 + `weapon-masteries` 8 + `feats` 17 + `species` 9 (proposta.md:55 e :223). O PT-3 entregou as 15 condições; o PT-5 registrou a pendência dos 52 restantes (`evidencia\pos-fase-b\pt5-fase2.md:11` e `:79`). **Recorte deste card = exatamente esses 52** (a proposta não agrupa de outro jeito; confirma o `ux\00-inventario-funcional.md:535`: «Maestrias / perícias / condições | 8 / 18 / 15 | ids idênticos aos do `ruleset`»).
- Medido no snapshot (`app\server\catalog\srd-5.2.1.json`, somente leitura): `skills` **18**, `weapon-masteries` **8**, `feats` **17**, `species` **9** → **52/52** ids listados em `03-dossiers\ids-fase1b.md`.
- Campos de prosa por grupo (medido no snapshot):
  - `skills` 18/18 com `description` (string, 1 linha) → `nomePt` + `descricaoPt`;
  - `weapon-masteries` 8/8 com `description` → `nomePt` + `descricaoPt`;
  - `feats` 17/17 com `description` (markdown com `\n` e `**negrito.**` nos **10** talentos de benefícios: `alert`, `magic-initiate`, `grappler` e os 7 `boon-*`; os outros 7 são uma linha) → `nomePt` + `descricaoPt`; o campo `repeatable` (4 talentos) e o tipo/pré-requisitos são **mecânicos** e não são paths de prosa permitidos (`catalog-i18n.js:40-56`) → ficam em EN, intocados;
  - `species` 9/9 **sem `description`** no snapshot (o registro só tem `type`, `size`/`size_options`, `speed` e referências a `traits`/`subspecies`; a prosa mora nas categorias `traits` 68 e `subspecies` 24, fora desta fase) → **só `nomePt`** (decisão registrada em `glossario.json:15` `regras.fase1b`).

## 2 · Arquivos alterados (todos no lane de documentação/catálogo)

| Arquivo | Mudança |
|---|---|
| `app\server\catalog\pt-BR\catalog.pt-BR.json` | +52 entradas: `skills/*` 18, `weapon-masteries/*` 8, `feats/*` 17 (cada uma `nomePt` + `descricaoPt`) e `species/*` 9 (só `nomePt`). Total **198 → 250** entradas; 137.762 → **151.702 bytes**; sha256 `0371f2fe418af0dc71abd14fd6c060c18579a9466275757764988ed0c637494b`. `git diff --numstat` = **199 inserções, 0 remoções** (as 198 entradas anteriores ficaram byte a byte intactas). |
| `app\server\catalog\pt-BR\manifest.pt-BR.json` | regenerado por `node scripts\catalog-ptbr.mjs --write`: `entries: 250`, `bytes: 151702`, `sha256: 0371f2fe418a…`, `sourceSnapshotSha256: 20cab21f…` (sha do arquivo de manifesto `a52b42ae…`). |
| `app\server\catalog\pt-BR\glossario.json` | +20 termos novos medidos na prosa (`termos` 60 → **80**) + `regras.fase1b` (`:15`) + texto de `ocorrencias.aplicaSe` (`:452`) citando os 20 da fase 1b. 18.012 bytes; sha256 `25793cd419628c5826b4c0d53f17e590399e1e8ff091149f32661f2026d6fc5a`. |
| `app\server\test\catalog-i18n.test.js` | asserts de estado atualizados: `REAL_ENTRIES` 198 → **250** (`:132`), contagens por grupo (`:135-140`: 15/183/18/8/17/9) e o `every()` de prefixos (`:143-144`: `conditions/`, `spells/`, `skills/`, `weapon-masteries/`, `feats/`, `species/`). Asserts de comportamento mantidos. |
| `app\server\test\i18n-lint.test.js` | `checked` 198 → **250** (`:62`, `:65`) e saída do CLI `invariantes ok: 250/250` (`:191`). |
| `evidencia\pos-fase-b\pt7-fase1b.md` + `evidencia\pos-fase-b\pt7-fase1b\**` | esta evidência e a pirâmide. |

**Intocados (verificado):** `app\server\catalog\srd-5.2.1.json` (sha256 `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b`, 1.966.533 bytes), `app\server\catalog\manifest.json`, `app\server\src\**`, `app\server\scripts\**` (validador/lint não precisaram mudar), `app\web\**`, `app\e2e\**`, `web\` do original. Havia alterações de outros workers no worktree (`app\server\src`, `app\server\test`, `app\server\migrations`, `README.md`…) — **não tocadas nem commitadas** aqui. Nenhuma mudança de UI/código foi necessária: o overlay é lido dinamicamente (`app\server\src\catalog.js:427` chama `applyOverlayEntry`) e a UI já renderiza `entry.i18n` (`app\web\src\screens\Biblioteca.jsx`).

## 3 · Decisões de termo (fase 1b; `glossario.json:15` → `regras.fase1b`)

1. **Perícias (18):** `nomePt` **idêntico aos rótulos de `SKILLS`** em `app\server\src\rulesets\dnd5e-2024\srd.js:12-31` — Acrobacia, Adestrar Animais, Arcanismo, Atletismo, Enganação, História, Intuição, Intimidação, Investigação, Medicina, Natureza, Percepção, Atuação, Persuasão, Religião, Prestidigitação, Furtividade, Sobrevivência (mesma régua da ficha e das regras).
2. **Espécies (9):** nomes PT da ficha (`app\web\src\ficha\dados.js:108-118` — `ESPECIES`; `:255-256`) — Draconato, Anão, Elfo, Gnomo, Golias, Pequenino, Humano, Orc, Tiefling. **Sem `descricaoPt`** (o snapshot não tem `description` para `species`; os traços são referências à categoria `traits`). `orc` e `tiefling` recebem `nomePt` igual à grafia EN (a ficha usa «Orc»/«Tiefling»).
3. **Maestrias de arma (8):** `nomePt` novo — `cleave` → «Fender», `graze` → «Raspar», `nick` → «Corte Rápido», `push` → «Empurrar», `sap` → «Debilitar», `slow` → «Desacelerar», `topple` → «Derrubar», `vex` → «Atormentar». Os rótulos de `MASTERIES` (`srd.js:117-158`) seguem em EN (são o `label` do ruleset, não o overlay). **Pés sem conversão** no texto PT («5 pés», «10 pés»), diferente dos resumos do ruleset que usam metros (3 m).
4. **Talentos (17):** `Boon of …` → «Dádiva de …» (Dádiva de Proeza em Combate, de Viagem Dimensional, do Destino, de Ofensiva Irresistível, de Recordação de Magias, do Espírito da Noite, da Visão Verdadeira); `Ability Score Increase` → «Aumento de Valor de Atributo»; `Ability Score Improvement` → «Aprimoramento de Valor de Atributo»; `Attack Advantage` → «Vantagem de Ataque»; `Initiative` → «Iniciativa» (`glossario.json` termo novo, 36×); `Punch and Grab` → «Soco e Agarrão».
5. **Propriedades e tipos (termos novos no glossário):** Light property → «propriedade Leve»; Two-Handed or Versatile property → «propriedade Duas Mãos ou Versátil»; Light, Medium, or Heavy armor → «armadura Leve, Média ou Pesada»; Bludgeoning/Piercing/Slashing → contundente/perfurante/cortante; Psychic/Radiant → psíquico/radiante (maiúsculos quando substantivo, como na fase 2: `Contundente, Perfurante e Cortante`, `exceto Psíquico e Radiante`); Resistance (dano) → «resistência» (o teste de resistência continua `saving throw`); Darkness → «Escuridão» (luz penumbra já existia); Speed → «Deslocamento»; spell list → «lista de magias»; feat → «talento»; weapon mastery → «maestria de arma»; melee attack roll → «jogada de ataque corpo a corpo»; Attack action → «ação de Ataque»; Grapple option → «opção Agarrar».
6. **Glossário fixo aplicado em 100%:** `saving throw` → teste de resistência (topple: «teste de resistência de Constituição»), `advantage`/`disadvantage` → vantagem/desvantagem, `spell slot` → espaço de magia, `DC` → «CD», `AC` → «Classe de Armadura», `proficiency bonus` → Bônus de Proficiência, `Long/Short Rest` → Descanso Longo/Curto, `Bonus Action`/`Reaction` → ação bônus/reação, `Unarmed Strike` → Ataque Desarmado, `D20 Test` → Teste de d20, `Truesight` → Visão Verdadeira, `Dim Light` → luz penumbra, `Difficult Terrain` etc. sem ocorrência nestes grupos.
7. **Nomes de condição** iguais aos do PT-3: «condição Incapacitado» (`alert`), «condição Invisível» (`boon-of-the-night-spirit`), «condição Caído» (`topple`), «condição Agarrado» (`grappler`).
8. **Pés, dados e números sem conversão:** `5 feet` → «5 pés», `10 feet` → «10 pés», `30/60 feet` → «30/60 pés»; `2d4`/`1d4` idênticos; `DC 8` → «CD 8»; `+1`/`+2` preservados.

## 4 · Termos novos no glossário (20; medidos na *prosa* — mesmo método do FIX-PT-D)

`initiative` 36 · `feat` 14 · `weapon mastery` null (campo mecânico `mastery`; rótulo de UI em `catalog-data.js:86`) · `spell list` 27 · `speed` 185 · `resistance` 82 · `darkness` 28 · `light, medium, or heavy armor` 1 · `light property` 2 · `two-handed or versatile property` 1 · `ability score increase` 8 · `boon of …` null (nomes no campo `name`, excluído da prosa) · `grapple option` 1 · `melee attack roll` 385 · `attack action` 20 · `bludgeoning` 157 · `piercing` 259 · `slashing` 186 · `psychic` 69 · `radiant` 79. Conferido por script: **20/20** batem com a contagem na prosa (`ocorrencias.metodo = "prosa"`, `camposExcluidos` = `index`, `url`, `name`, `type`); os 36 termos da fase 2 continuam **36/36**; os 24 da fase 1 seguem com os números da proposta §5.1 (não recontados). `termos` 60 → **80**.

## 5 · Invariantes e anomalias do EN preservadas

- **Invariantes (§6.3) — `node scripts/i18n-lint.mjs`:** `invariantes ok: 250/250 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto`. Por campo (EN × PT): multiconjunto de dados, multiconjunto de números, nomes canônicos EN, termos proibidos (`saving throw`, `spell slot`, `advantage`, `disadvantage`). **0 violação.**
- **Anomalias do EN preservadas (conferido por script, campo a campo):**
  - `skills` (18) e `weapon-masteries` (8): uma linha, sem negrito e sem quebra de linha no EN = no PT (0 `\n`, 0 `**`);
  - `feats` (17): mesmo número de quebras `\n` e de marcadores `**` do EN em todos — 10 talentos de benefícios (`grappler` 4, `magic-initiate` 3, `boon-of-irresistible-offense` 3, `boon-of-the-night-spirit` 3, `alert` 2, os outros 5 `boon-*` 2; `**` = 2× as quebras) e 7 de uma linha (0/0);
  - `species` (9): sem prosa no EN = sem `descricaoPt` (só `nomePt`), nenhuma prosa inventada;
  - `grappler`/`alert`/`boon-*`: reticências/aspas do EN sem problema; nenhum dado/número alterado (lint verde).
  - 0 palavra inglesa remanescente no corpo PT dos novos textos (varredura por script; o único falso positivo do filtro foi «for» de «força»).

## 6 · Validação (execução real, `app\server`, 2027-01-01)

| Comando | Resultado |
|---|---|
| `node scripts\catalog-ptbr.mjs --write` | 1 warn esperado de `overlay_manifest_hash_mismatch` (o manifesto é reescrito em seguida) → `manifest escrito: pt-BR\manifest.pt-BR.json (250 entradas, sha256 0371f2fe418a…)` |
| `node scripts\catalog-ptbr.mjs --check` | `overlay valido: 250 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` (exit 0) |
| `node scripts\i18n-lint.mjs` | `invariantes ok: 250/250 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` (exit 0) |
| `cd app\server && npm test` | **Test Files 33 passed (33) · Tests 265 passed (265)** |
| `sha256sum app/server/catalog/srd-5.2.1.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado) |
| `sha256sum` overlay × manifest | `0371f2fe418af0dc71abd14fd6c060c18579a9466275757764988ed0c637494b` = `manifest.pt-BR.json.sha256` (151.702 bytes, 250 entradas) |
| Probe `catalog.js` (`node -e`) | overlay `loaded` 250; `skills/stealth` → `{nomePt:'Furtividade', descricaoPt:'…'}`; `weapon-masteries/topple` e `feats/boon-of-fate` com `i18n`; `species/halfling` → `{nomePt:'Pequenino'}`; busca `furtividade` → `skills/stealth`; busca `pequenino` → `species/halfling` |

**Baseline antes do ajuste dos testes:** 33 arquivos / 265 testes, **3 falhas**, todas asserts de estado com a contagem fixa em 198 (`test/catalog-i18n.test.js:132`; `test/i18n-lint.test.js:65` e `:191`). Ajustado só o estado esperado (250 + contagem por grupo nos prefixos); **nenhum invariante ou assert de comportamento afrouxado**.

## 7 · Revisão editorial própria

Passada sentença a sentença nos 43 textos com prosa (18 skills + 8 weapon-masteries + 17 feats) e conferência dos 9 `nomePt` de espécie contra a ficha; varredura automatizada de palavras EN, de `**`/quebras (paridade com o EN) e de invariantes. Ajustes feitos na revisão: «Socar e Agarrar» → «Soco e Agarrão» (título nominal, como os demais); «modificador de atributo» (não «de habilidade»); «a até 5 pés» / «a até 60 pés» (estilo das fases 1a/2); «Deslocamento»/«luz penumbra»/«Escuridão»/«Iniciativa» com a mesma capitalização do overlay existente. 3 amostras EN → PT em `03-dossiers\amostras-e-anomalias.md`.

## 8 · Dúvidas de tradução registradas (para o dono decidir, sem retrabalho no mecanismo)

- `nomePt` inventivo das **8 maestrias de arma** (`Fender`, `Raspar`, `Corte Rápido`, `Empurrar`, `Debilitar`, `Desacelerar`, `Derrubar`, `Atormentar`) e dos **17 talentos** (`Alerta`, `Iniciado em Magia`, `Atacante Selvagem`, `Habilidoso`, `Aprimoramento de Valor de Atributo`, `Agarrador`, `Arquearia`, `Defesa`, `Combate com Arma Grande`, `Combate com Duas Armas`, `Dádiva de …`). Trocar um nome é editar 1 string em `catalog.pt-BR.json` + `--write` (o `nomePt` não é chave). `srd.js` mantém os rótulos EN de `MASTERIES`.
- **Espécies sem `descricaoPt`:** o snapshot não traz `description` em `species` (só referências a `traits`/`subspecies`); a prosa dessas duas categorias fica para a fase 5. Se o dono quiser texto de espécie no catálogo antes disso, é decisão de escopo (não há EN para traduzir aqui).
- «Dádiva de …» para `Boon of …` (talentos `epic-boon`); alternativa seria manter «Boon» em EN. «Pequenino» (ficha) × «Halfling» (EN) — seguimos a ficha.

## 9 · Pendências / drift fora do card

- **Docs de estado ainda com «198 entradas / 52 só EN»** (achado de coerência, não corrigido aqui — fora do DESTINO autorizado): `README.md:3` e `:261`, `app\docs\fase-b\traducao-srd\proposta.md:3` (linha de status). Registrado para o lane de docs (DOC-AUD) ou para o fechamento da revisão independente.
- Fases seguintes da proposta (§3): 3 = `equipment` (182), 4 = `monsters` CR ≤ 5 (251), 5 = resto (643). Nada delas tocado aqui.
- Revisão independente: card filho `t_a3f5e5fa` (lê esta evidência, o diff e roda os mesmos comandos).

## 10 · Commit

- `feat(catalog): traducao pt-BR de skills, weapon-masteries, feats e species (52)` — **local, sem push**.
