# PT-5 · Fase 2 — tradução PT-BR das magias de nível 0–3 do catálogo SRD 5.2.1

**Card:** PT-5 (`t_f689d082`) · **Data:** 2026-12-31 · **Fase:** 2
**Fonte:** `app\docs\fase-b\traducao-srd\proposta.md` (aprovada pelo dono em 31/12/2026) — §3 linha 56 (`2 — Magias de nível baixo (0–3) … 183 … description + higher_level`), §10 linha 230 (`a fase 2 (magias nv 0–3)`), §5 (glossário/regra de não-traduzir), §6.3 (lint de invariantes).
**Pirâmide:** `evidencia\pos-fase-b\pt5-fase2\00-index.md` (resumo em 1 tela, mapa doc↔código, dossiês com ids/validação/amostras).

## 1 · Escopo — qual é a «fase 2»

- A proposta define as fases **por uso**, na ordem pedida (proposta.md:50) e a tabela da §3. A linha imediatamente seguinte à fase 1 é: **«2 — Magias de nível baixo (0–3): `spells` nv 0 (27), 1 (57), 2 (57), 3 (42) — `description` + `higher_level` — 183 registros»** (proposta.md:56). O §10 confirma: «Confirmar que a fase 2 (magias nv 0–3) e as seguintes só entram após a amostra da fase 1?» (proposta.md:230).
- Medido no snapshot (`app\server\catalog\srd-5.2.1.json`, somente leitura): `spells` tem 339 registros; `level` ∈ {0,1,2,3} → **27 + 57 + 57 + 42 = 183** registros (`prosa EN`: 90.631 chars em `description` + 6.481 chars em `higher_level`, 59 magias com `higher_level`).
- **Nota de escopo (registrada, não resolvida aqui):** a «fase 1» da proposta tem 67 registros (15 `conditions` + 18 `skills` + 8 `weapon-masteries` + 17 `feats` + 9 `species`, proposta.md:55); o PT-3 entregou só `conditions` (15/15). Os 52 restantes (`skills`, `weapon-masteries`, `feats`, `species`) continuam «só EN» — **pendentes**; não fazem parte da linha «2 — Magias de nível baixo» e não foram tocados neste card. Lista completa dos 183 ids (N/N): `03-dossiers\ids-fase2.md`.

## 2 · Arquivos alterados (todos no lane de documentação/catálogo)

| Arquivo | Mudança |
|---|---|
| `app\server\catalog\pt-BR\catalog.pt-BR.json` | +183 entradas `spells/<index>` (chaves permitidas: `nomePt`, `descricaoPt`, `campos.higher_level`). Total **15 → 198** entradas; 8.593 → **137.762 bytes**; sha256 `fac5ae125f1d3c519b7a8a38e8b7bb976cee3f077e5eccf10924e207fc152083`. |
| `app\server\catalog\pt-BR\manifest.pt-BR.json` | regenerado por `node scripts/catalog-ptbr.mjs --write`: `entries: 198`, `bytes: 137762`, `sha256: fac5ae12…`, `sourceSnapshotSha256: 20cab21f…`. |
| `app\server\catalog\pt-BR\glossario.json` | +36 termos medidos no snapshot (tabela §5) e `regras.fase2` com as decisões de termo da fase. `termos`: 24 → **60**. |
| `app\server\test\catalog-i18n.test.js` | asserts de estado da fase 0/1 atualizados para a fase 2 (contagem 15 → 198; `fireball` agora tem `i18n`; `wish` (nv 9) segue sem `i18n`); asserts de comportamento mantidos. |
| `app\server\test\i18n-lint.test.js` | contagem `checked` 15 → 198 e saída do CLI `invariantes ok: 198/198`. |
| `evidencia\pos-fase-b\pt5-fase2.md` + `evidencia\pos-fase-b\pt5-fase2\**` | esta evidência e a pirâmide. |

**Intocados (verificado):** `app\server\catalog\srd-5.2.1.json` (sha256 `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b`), `app\server\catalog\manifest.json`, `app\server\src\**`, `app\web\**` (havia alterações de outro worker no worktree — não tocadas nem commitadas), `ux\`, `web\` do original. O overlay é lido dinamicamente (`app\server\src\catalog.js:427` chama `applyOverlayEntry`; `app\web\src\screens\Biblioteca.jsx:179-188` monta os blocos a partir de `entry.i18n`, inclusive `campos.higher_level` — rótulo em `Biblioteca.jsx:165`), então **nenhuma mudança de UI/código foi necessária**.

## 3 · Decisões de termo (fase 2)

1. **Glossário fixo** aplicado em 100% dos textos: `saving throw` → «teste de resistência», `advantage`/`disadvantage` → «vantagem»/«desvantagem», `spell slot` → «espaço de magia», `DC` → «CD», `AC` → «CA», `hit points` → «pontos de vida», `condition` → «condição» (+ nomes de condição iguais às do PT-3: Enfeitiçado, Cego, Surdo, Caído, Impedido, Paralisado, Envenenado, Inconsciente, Amedrontado, Incapacitado, Exausto, Invisível), `cantrip` → «truque», `bonus action` → «ação bônus», `reaction` → «reação», `creature type` → Fera/Aberração/Celestial/Elemental/Feérico/Corruptor/Morto-vivo/Humanoide/Construto/Planta.
2. **Nomes de magia:** `nomePt` para as 176 magias fora da lista canônica; as **5 magias da lista `nomes-canonicos-EN.json`** (`Fireball`, `Cure Wounds`, `Shield`, `Magic Missile`, `Fire Bolt`) ficam **sem `nomePt`** (nome EN é o título). `Shillelagh` e `Hex` também ficaram sem `nomePt` (nome EN consagrado/emprestado) → 7 entradas sem `nomePt`.
3. **Referência a outra magia no corpo do texto:** magia já traduzida usa o nome PT do overlay (`Detectar Magia`, `Rajada de Vento`, `Tranca Arcana`, `Alarme`, `Glifo de Proteção`, `Ver o Invisível`, `Crescimento de Plantas`); magia **fora da fase 2** fica em EN (`Hallow`, `Raise Dead`, `Polymorph`); nomes canônicos ficam sempre em EN (`Magic Missile` em `Shield`).
4. **Ataques de magia:** `ranged spell attack` → «ataque de magia à distância»; `melee spell attack` → «ataque de magia corpo a corpo»; `spell save DC` → «CD de resistência de magia».
5. **Tipos de ação (2024):** `Magic/Study/Search/Dash/Dodge action` → «ação de Magia/Estudo/Busca/Disparada/Esquivar»; `Attack/Disengage/Hide/Utilize` mantidos como ação de Ataque/Desengajar/Esconder-se/Utilizar (glossário).
6. **Estruturas do SRD 2024:** `Cubo/Esfera/Cone/Linha/Cilindro/Emanção` (formas de área, maiúsculas como no EN); `Terreno Difícil`, `luz plena`/`luz penumbra` (Bright/Dim Light), `Fortemente/Levemente Obscurecido`, `Deslocamento de Voo/Natação/Escalada`, `pontos de vida temporários`, `Nível de Desafio`, `Descanso Curto/Longo`, `Cobertura Média`/`Cobertura de Três Quartos`, `Percepção às Cegas` (Blindsight), `Visão Verdadeira` (Truesight), `Visão no Escuro` (Darkvision), `Ataque Desarmado`, `Ataque de Oportunidade`, `Teste de d20`.
7. **Fórmulas de cabeçalho:** `Cantrip Upgrade.` → «Aprimoramento de truque.»; `Using a Higher-Level Spell Slot.` → «Usando um Espaço de Magia de Nível Superior.» (mantido **inline** onde o EN está inline — ver §5).
8. **Pés, dados e números sem conversão:** `30 feet` → «30 pés», `2d6` → `2d6`, `1d8 + 2`, `CD 15`, percentuais «25 por cento», milhar `1.000` (EN `1,000`), pesos `libras`, volumes `galões`.
9. **`higher_level` das magias:** vai em `campos.higher_level` (formato da proposta §4; validador em `src/catalog-i18n.js:40-42`), nunca em `descricaoPt`. Exceção de forma do EN: 6 magias trazem o bloco «Using a Higher-Level Spell Slot» **dentro de `description`** (`cure-wounds`, `ray-of-sickness`, `thunderwave`, `dragons-breath`, `prayer-of-healing`, `shatter`) — o bloco ficou em `descricaoPt`, como no EN, e essas magias não têm `higher_level` separado.

## 4 · Glossário aplicado (termos novos registrados em `glossario.json`)

Medidos no snapshot (ocorrência no texto EN inteiro): `spell save DC` 106 → «CD de resistência de magia» · `attack roll` 562 → «jogada de ataque» · `Magic action` 165 → «ação de Magia» · `ability check` 37 → «teste de habilidade» · `spellcasting ability` → «atributo de conjuração» · `Cantrip Upgrade` 15 → «Aprimoramento de truque» · `Study action` 11 → «ação de Estudo» · `Search action` 1 → «ação de Busca» · `Dash action` → «ação de Disparada» · `Dodge action` → «ação de Esquivar» · `Difficult Terrain` → «Terreno Difícil» · `Temporary Hit Points` → «pontos de vida temporários» · `Bright Light`/`Dim Light` → «luz plena»/«luz penumbra» · `Heavily/Lightly Obscured` → «Fortemente/Levemente Obscurecido» · `Emanation` → «Emanação» · `Blindsight`/`Truesight`/`Darkvision` → «Percepção às Cegas»/«Visão Verdadeira»/«Visão no Escuro» · `Unarmed Strike` → «Ataque Desarmado» · `Opportunity Attack` → «Ataque de Oportunidade» · `Short/Long Rest` → «Descanso Curto/Longo» · `Half Cover`/`Three-Quarters Cover` → «Cobertura Média»/«Cobertura de Três Quartos» · `Fly/Swim/Climb Speed` → «Deslocamento de Voo/Natação/Escalada» · `Challenge Rating` → «Nível de Desafio» · `D20 Test` → «Teste de d20» · `ranged/melee spell attack` → «ataque de magia à distância/corpo a corpo» · `Using a Higher-Level Spell Slot` → «Usando um Espaço de Magia de Nível Superior» · `Death Saving Throw` → «Teste de Resistência contra Morte». Total de `termos` no glossário: **60** (24 existentes + 36 novos).

## 5 · Invariantes e anomalias do EN preservadas

- **Invariantes (§6.3) — `node scripts/i18n-lint.mjs`:** `invariantes ok: 198/198 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto`. O lint compara, campo a campo (EN × PT), multiconjunto de dados (`\d+d\d+…`), multiconjunto de números (`\d+`), nomes canônicos EN e termos proibidos (`saving throw`, `spell slot`, `advantage`, `disadvantage`).
- **Anomalias do EN preservadas (conferidas por script, campo a campo):**
  - **espaço inicial na descrição**: 10 magias (EN = PT: `dancing-lights`, `message`, `knock`, `flame-blade`, `heat-metal`, `misty-step`, `moonbeam`, `rope-trick`, `fly`, `plant-growth`);
  - **separador de parágrafo `\n   ` (3 espaços)** em vez de `\n  `: `hunters-mark`, `call-lightning`, `stinking-cloud` (EN = PT);
  - **bloco inline «Usando um Espaço de Magia de Nível Superior»** com os `   ` triplos do EN: `thunderwave`, `dragons-breath`, `prayer-of-healing` (EN = PT);
  - **tabela em texto** em `augury` (`Presságios` … `Favor | Bons` …) — mesma estrutura de linhas/pipe do EN;
  - **bloco de estatísticas em markdown** no `higher_level` de `find-steed` (`Corcel Sobrenatural`: tabela de atributos, Traços, Ações, Ações Bônus) — mesmo número de linhas de tabela (40 `|`) e todos os números/valores do EN (`+4`, `-2`, `1d8`, `2d8`, `110`, `XP 0`…);
  - **pontuação atípica** mantida: `(veja "Monstros." para os blocos de estatísticas)` em `animate-dead` (ponto dentro das aspas como no EN); `—` e `•` preservados;
  - parágrafos: 105 descrições com quebras de linha no EN → 105 no PT, com o mesmo número de separadores `\n  `.

## 6 · Validação (execução real, `app\server`, Node v22.22.3)

| Comando | Resultado |
|---|---|
| `node scripts/catalog-ptbr.mjs --write` | `manifest escrito: pt-BR\manifest.pt-BR.json (198 entradas, sha256 fac5ae125f1d…)` (houve antes 1 warn esperado de `overlay_manifest_bytes_mismatch` — o manifesto é reescrito no mesmo comando) |
| `node scripts/catalog-ptbr.mjs --check` | `overlay valido: 198 entrada(s), locale pt-BR, snapshot 20cab21f9836… intacto` + lista dos 198 ids |
| `node scripts/i18n-lint.mjs` | `invariantes ok: 198/198 entrada(s) — dados/numeros EN<=PT, nomes canonicos EN preservados, 0 termo proibido, snapshot 20cab21f9836… intacto` |
| `cd app\server && npm test` | **Test Files 32 passed (32) · Tests 229 passed (229)** (9,02 s) |
| `sha256sum app/server/catalog/srd-5.2.1.json` | `20cab21f9836c747896e312800d794a3cc5c8ac38ec1fb0c1ae72acebbf3af5b` (intocado) |
| `sha256sum app/server/catalog/pt-BR/catalog.pt-BR.json` | `fac5ae125f1d3c519b7a8a38e8b7bb976cee3f077e5eccf10924e207fc152083` (= `manifest.pt-BR.json.sha256`) |

**Baseline antes do ajuste dos testes:** 4 falhas, todas asserts de estado das fases anteriores com a contagem fixa em 15 (ou `fireball` «sem i18n»): `test/catalog-i18n.test.js:131` (198 ≠ 15), `:183` (`fireball` agora tem `i18n`), `test/i18n-lint.test.js:65` (checked 198 ≠ 15) e `:191` (`invariantes ok: 198/198`). Ajustado só o estado esperado; **nenhum invariante foi afrouxado** (o lint continua comparando EN × PT; os asserts de comportamento — nome EN, `description` EN intacta, busca EN primeiro, alias PT, ausência de `i18n` fora do overlay — seguem, e ganharam dois novos: `wish` (nv 9) sem `i18n` e `fireball.i18n` sem `nomePt`).

## 7 · Revisão editorial própria

Passada sentença a sentença nos 183 textos (PT-BR idiomático de mesa) + varredura automatizada: 0 palavra inglesa remanescente no corpo PT (fora de nomes de magia em EN e das siglas registradas em `glossario.json` → `siglas`: CA, CD e PV no texto geral e MOD, RES, XP, ND e BP no bloco de estatísticas de `spells/find-steed` — recorte corrigido no FIX-PT-D, que registrou as siglas e recontou os `ocorrenciasSnapshot` da fase 2); concordância corrigida (`shillelagh`: «Uma Clava ou um Bordão»); padronização de «alvo/criatura», «espaço de magia de nível X», «teste de resistência de X», «CD de resistência de magia», «teste de resistência» para o `save` avulso. Ver 3 amostras EN → PT e as dúvidas de tradução em `03-dossiers\amostras-e-anomalias.md` e no comentário do card.

## 8 · Dúvidas de tradução registradas (para o dono decidir, sem retrabalho no mecanismo)

- `nomePt` inventivo de magias fora da lista canônica (ex.: `Eldritch Blast` → «Rajada Mística», `Hideous Laughter` → «Riso Incontrolável», `Tiny Hut` → «Cabana Minúscula», `Goodberry` → «Baga Curativa», `Guiding Bolt` → «Raio Guia», `Sleet Storm` → «Tempestade de Granizo»). Trocar um nome é editar 1 string em `catalog.pt-BR.json` + `--write` (o `nomePt` não é chave).
- `Hex` e `Shillelagh` ficaram sem `nomePt` (nome EN de uso corrente); a decisão está em `glossario.json` → `regras.fase2`.
- «ação de Magia/Estudo/Busca/Disparada/Esquivar» seguem a nomenclatura 2024; se a mesa preferir minúsculas nessas locuções, é troca de termo no glossário + substituição nos textos.

## 9 · Pendências fora do card

- `skills` (18), `weapon-masteries` (8), `feats` (17), `species` (9) — 52 registros restantes do grupo da fase 1 da proposta (proposta.md:55) — seguem «só EN».
- Revisão independente: card **PT-6** (`t_0b02058a`), que lê esta evidência, o diff e roda os mesmos comandos.
